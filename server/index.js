const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

function encodeFormBody(data) {
  if (typeof data === 'string') return data;
  if (typeof data === 'object' && data !== null) {
    return Object.entries(data)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join('&');
  }
  return String(data);
}

function classifyNodeError(error) {
  const code = error.cause?.code || error.code || '';
  const msg = (error.message || '').toLowerCase();

  if (code === 'ECONNREFUSED') {
    return 'ECONNREFUSED: Connection refused — target server is not running or port is wrong';
  }
  if (code === 'ENOTFOUND') {
    return `ENOTFOUND: DNS lookup failed — domain "${error.hostname || 'unknown'}" could not be resolved`;
  }
  if (code === 'ETIMEDOUT' || code === 'ESOCKETTIMEDOUT') {
    return 'ETIMEDOUT: Request timed out — server took too long to respond';
  }
  if (code === 'CERT_HAS_EXPIRED') {
    return 'CERT_HAS_EXPIRED: SSL certificate has expired';
  }
  if (code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' || code === 'SELF_SIGNED_CERT_IN_CHAIN') {
    return `${code}: SSL certificate verification failed — self-signed or invalid certificate`;
  }
  if (msg.includes('invalid url')) {
    return `Invalid URL: ${error.message}`;
  }
  if (msg.includes('fetch failed')) {
    return `Network error: ${error.cause?.message || error.message}`;
  }

  return error.message || 'Request failed';
}

app.post('/api/proxy', async (req, res) => {
  const { method, url, headers = {}, body, bodyType } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required', errorCode: 'INVALID_URL' });
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    return res.status(400).json({
      error: `Invalid URL format: "${url}" — URL must include protocol (https://)`,
      errorCode: 'INVALID_URL',
    });
  }

  const startTime = Date.now();

  try {
    const fetchHeaders = { ...headers };

    if (bodyType === 'json' && body) {
      fetchHeaders['Content-Type'] = fetchHeaders['Content-Type'] || 'application/json';
    }

    if (bodyType === 'form' && body) {
      fetchHeaders['Content-Type'] =
        fetchHeaders['Content-Type'] || 'application/x-www-form-urlencoded';
    }

    const fetchOptions = {
      method: method || 'GET',
      headers: fetchHeaders,
      redirect: 'follow',
      signal: AbortSignal.timeout(30000),
    };

    if (body && !['GET', 'HEAD'].includes(method?.toUpperCase())) {
      if (bodyType === 'json') {
        fetchOptions.body = JSON.stringify(body);
      } else if (bodyType === 'form') {
        fetchOptions.body = encodeFormBody(body);
      } else {
        fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
      }
    }

    const response = await fetch(url, fetchOptions);
    const duration = Date.now() - startTime;

    const responseHeaders = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    const contentType = response.headers.get('content-type') || '';
    let responseBody;

    if (contentType.includes('application/json')) {
      try {
        responseBody = await response.json();
      } catch {
        responseBody = await response.text();
      }
    } else {
      responseBody = await response.text();
    }

    res.json({
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      body: responseBody,
      duration,
      size:
        typeof responseBody === 'string'
          ? responseBody.length
          : JSON.stringify(responseBody).length,
    });
  } catch (error) {
    const duration = Date.now() - startTime;
    const friendlyError = classifyNodeError(error);

    res.status(502).json({
      error: friendlyError,
      errorCode: error.cause?.code || error.code || 'NETWORK_ERROR',
      duration,
      target: parsedUrl.hostname,
    });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Postwoman proxy server running on http://localhost:${PORT}`);
});
