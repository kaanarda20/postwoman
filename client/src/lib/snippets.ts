import type { ApiRequest, CodeSnippetLang } from '../types';
import { buildUrl, headersToRecord } from '../utils';

function escapeShell(s: string): string {
  return s.replace(/'/g, "'\\''");
}

function escapeJson(s: string): string {
  return JSON.stringify(s);
}

export function generateSnippet(request: ApiRequest, lang: CodeSnippetLang): string {
  const url = buildUrl(
    request.url,
    request.params.filter((p) => p.enabled && p.key.trim()),
  );
  const headers = headersToRecord(request.headers);
  const hasBody = request.bodyType !== 'none' && request.body.trim();

  switch (lang) {
    case 'curl': {
      let cmd = `curl -X ${request.method} '${escapeShell(url)}'`;
      Object.entries(headers).forEach(([k, v]) => {
        cmd += ` \\\n  -H '${escapeShell(k)}: ${escapeShell(v)}'`;
      });
      if (hasBody) {
        cmd += ` \\\n  -d '${escapeShell(request.body)}'`;
      }
      return cmd;
    }

    case 'fetch': {
      const opts: Record<string, unknown> = { method: request.method };
      if (Object.keys(headers).length) opts.headers = headers;
      if (hasBody) {
        opts.body =
          request.bodyType === 'json'
            ? `JSON.stringify(${request.body})`
            : escapeJson(request.body);
      }
      const optsStr = JSON.stringify(opts, null, 2)
        .replace(`"JSON.stringify(${request.body})"`, `JSON.stringify(${request.body})`);
      return `const response = await fetch('${url}', ${optsStr});\nconst data = await response.json();\nconsole.log(data);`;
    }

    case 'axios': {
      const config: Record<string, unknown> = {
        method: request.method.toLowerCase(),
        url: `'${url}'`,
      };
      if (Object.keys(headers).length) config.headers = headers;
      if (hasBody) {
        config.data = request.bodyType === 'json' ? JSON.parse(request.body) : request.body;
      }
      const configStr = JSON.stringify(config, null, 2).replace(`"url": "\"${url}\""`, `"url": "${url}"`);
      return `import axios from 'axios';\n\nconst response = await axios(${configStr.replace('"url": ', 'url: ').replace(/"method":/, 'method:').replace(/"headers":/, 'headers:').replace(/"data":/, 'data:')});\nconsole.log(response.data);`;
    }

    case 'python': {
      let code = 'import requests\n\n';
      code += `url = "${url}"\n`;
      if (Object.keys(headers).length) {
        code += `headers = ${JSON.stringify(headers, null, 2)}\n`;
      }
      if (hasBody) {
        code += `payload = ${request.bodyType === 'json' ? request.body : escapeJson(request.body)}\n`;
      }
      const args = ['url'];
      if (Object.keys(headers).length) args.push('headers=headers');
      if (hasBody) args.push(`json=payload` as string);
      code += `\nresponse = requests.${request.method.toLowerCase()}(${args.join(', ')})\n`;
      code += 'print(response.json())';
      return code;
    }

    case 'go': {
      let code = `package main\n\nimport (\n\t"fmt"\n\t"io"\n\t"net/http"\n\t"strings"\n)\n\nfunc main() {\n`;
      if (hasBody) {
        code += `\tpayload := strings.NewReader(\`${request.body}\`)\n`;
        code += `\treq, _ := http.NewRequest("${request.method}", "${url}", payload)\n`;
      } else {
        code += `\treq, _ := http.NewRequest("${request.method}", "${url}", nil)\n`;
      }
      Object.entries(headers).forEach(([k, v]) => {
        code += `\treq.Header.Add("${k}", "${v}")\n`;
      });
      code += `\tres, _ := http.DefaultClient.Do(req)\n\tdefer res.Body.Close()\n\tbody, _ := io.ReadAll(res.Body)\n\tfmt.Println(string(body))\n}`;
      return code;
    }

    default:
      return '';
  }
}
