import type { ApiRequest, AuthConfig, KeyValue } from '../types';

export function defaultAuth(): AuthConfig {
  return {
    type: 'none',
    bearerToken: '',
    username: '',
    password: '',
    apiKeyName: '',
    apiKeyValue: '',
    apiKeyPlacement: 'header',
  };
}

export function applyAuth(
  request: ApiRequest,
  headers: Record<string, string>,
  params: KeyValue[],
): { headers: Record<string, string>; params: KeyValue[] } {
  const auth = request.auth;
  const resultHeaders = { ...headers };
  const resultParams = [...params];

  if (auth.type === 'bearer' && auth.bearerToken.trim()) {
    resultHeaders['Authorization'] = `Bearer ${auth.bearerToken.trim()}`;
  }

  if (auth.type === 'basic' && auth.username) {
    const encoded = btoa(`${auth.username}:${auth.password}`);
    resultHeaders['Authorization'] = `Basic ${encoded}`;
  }

  if (auth.type === 'apikey' && auth.apiKeyName.trim() && auth.apiKeyValue.trim()) {
    if (auth.apiKeyPlacement === 'header') {
      resultHeaders[auth.apiKeyName.trim()] = auth.apiKeyValue.trim();
    } else {
      resultParams.push({
        id: 'auth-apikey',
        key: auth.apiKeyName.trim(),
        value: auth.apiKeyValue.trim(),
        enabled: true,
      });
    }
  }

  return { headers: resultHeaders, params: resultParams };
}
