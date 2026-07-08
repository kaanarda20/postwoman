import type { ApiRequest, HttpMethod } from '../types';
import { createKeyValue, generateId } from '../utils';
import { defaultAuth } from './auth';

export function parseCurl(input: string): Partial<ApiRequest> {
  const normalized = input
    .replace(/\\\r?\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized.toLowerCase().includes('curl')) {
    throw new Error('Invalid cURL command');
  }

  let method: HttpMethod = 'GET';
  const methodMatch = normalized.match(/-X\s+['"]?(\w+)['"]?/i);
  if (methodMatch) {
    method = methodMatch[1].toUpperCase() as HttpMethod;
  }

  const urlPatterns = [
    /curl\s+(?:[^'"]*\s+)?['"](https?:\/\/[^'"]+)['"]/i,
    /curl\s+(?:[^'"]*\s+)?(https?:\/\/[^\s'"]+)/i,
    /['"](https?:\/\/[^'"]+)['"]/i,
  ];

  let url = '';
  for (const pattern of urlPatterns) {
    const match = normalized.match(pattern);
    if (match) {
      url = match[1];
      break;
    }
  }

  if (!url) throw new Error('Could not extract URL from cURL command');

  const headers: ReturnType<typeof createKeyValue>[] = [];
  const headerRegex = /-H\s+['"]([^:'"]+):\s*([^'"]*)['"]/gi;
  let headerMatch;
  while ((headerMatch = headerRegex.exec(normalized)) !== null) {
    headers.push(createKeyValue(headerMatch[1].trim(), headerMatch[2].trim()));
  }

  let body = '';
  let bodyType: ApiRequest['bodyType'] = 'none';

  const dataMatch =
    normalized.match(/(?:-d|--data|--data-raw|--data-binary)\s+['"](.+?)['"](?:\s|$)/i) ||
    normalized.match(/(?:-d|--data|--data-raw|--data-binary)\s+(\{.+?\})(?:\s|$)/i);

  if (dataMatch) {
    body = dataMatch[1];
    bodyType = 'json';
    method = method === 'GET' ? 'POST' : method;

    const hasContentType = headers.some((h) => h.key.toLowerCase() === 'content-type');
    if (!hasContentType) {
      headers.push(createKeyValue('Content-Type', 'application/json'));
    }
  }

  const auth = defaultAuth();
  const authHeader = headers.find((h) => h.key.toLowerCase() === 'authorization');
  if (authHeader) {
    if (authHeader.value.toLowerCase().startsWith('bearer ')) {
      auth.type = 'bearer';
      auth.bearerToken = authHeader.value.slice(7);
    } else if (authHeader.value.toLowerCase().startsWith('basic ')) {
      auth.type = 'basic';
      try {
        const decoded = atob(authHeader.value.slice(6));
        const [username, ...rest] = decoded.split(':');
        auth.username = username;
        auth.password = rest.join(':');
      } catch {}
    }
  }

  return {
    id: generateId(),
    name: 'Imported Request',
    method,
    url,
    params: [createKeyValue()],
    headers: headers.length > 0 ? headers : [createKeyValue()],
    formFields: [createKeyValue()],
    bodyType,
    body: body || (bodyType === 'json' ? '{\n  \n}' : ''),
    graphqlVariables: '{\n  \n}',
    auth,
    createdAt: Date.now(),
  };
}
