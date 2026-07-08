import type { ApiRequest } from './types';
import { defaultAuth } from './lib/auth';

export function generateId(): string {
  return crypto.randomUUID();
}

export function createKeyValue(key = '', value = ''): import('./types').KeyValue {
  return { id: generateId(), key, value, enabled: true };
}

export function createEmptyRequest(): ApiRequest {
  return {
    id: generateId(),
    name: 'Untitled Request',
    method: 'GET',
    url: '',
    params: [createKeyValue()],
    headers: [createKeyValue('Content-Type', 'application/json')],
    formFields: [createKeyValue()],
    bodyType: 'json',
    body: '{\n  \n}',
    graphqlVariables: '{\n  \n}',
    auth: defaultAuth(),
    createdAt: Date.now(),
  };
}

export function buildUrl(baseUrl: string, params: import('./types').KeyValue[]): string {
  const enabled = params.filter((p) => p.enabled && p.key.trim());
  if (enabled.length === 0) return baseUrl;

  try {
    const url = new URL(baseUrl);
    enabled.forEach((p) => url.searchParams.set(p.key, p.value));
    return url.toString();
  } catch {
    const query = enabled
      .map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`)
      .join('&');
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}${query}`;
  }
}

export function headersToRecord(headers: import('./types').KeyValue[]): Record<string, string> {
  const record: Record<string, string> = {};
  headers
    .filter((h) => h.enabled && h.key.trim())
    .forEach((h) => {
      record[h.key] = h.value;
    });
  return record;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatJson(value: unknown): string {
  if (typeof value === 'string') {
    try {
      return JSON.stringify(JSON.parse(value), null, 2);
    } catch {
      return value;
    }
  }
  return JSON.stringify(value, null, 2);
}

export function getStatusColor(status: number): string {
  if (status >= 200 && status < 300) return 'text-emerald-400';
  if (status >= 300 && status < 400) return 'text-amber-400';
  if (status >= 400 && status < 500) return 'text-orange-400';
  if (status >= 500) return 'text-red-400';
  return 'text-muted';
}

export const METHOD_COLORS: Record<string, string> = {
  GET: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  POST: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  PUT: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  PATCH: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  DELETE: 'bg-red-500/20 text-red-400 border-red-500/30',
  HEAD: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
  OPTIONS: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
};

export function migrateCollection(col: Partial<import('./types').Collection>): import('./types').Collection {
  return {
    id: col.id || generateId(),
    name: col.name || 'Untitled',
    folders: col.folders || [],
    requests: (col.requests || []).map(migrateRequest),
    createdAt: col.createdAt || Date.now(),
  };
}

export function migrateRequest(req: Partial<ApiRequest>): ApiRequest {
  return {
    id: req.id || generateId(),
    name: req.name || 'Untitled',
    method: req.method || 'GET',
    url: req.url || '',
    params: req.params || [createKeyValue()],
    headers: req.headers || [createKeyValue()],
    formFields: req.formFields || [createKeyValue()],
    bodyType: req.bodyType || 'json',
    body: req.body ?? '{\n  \n}',
    graphqlVariables: req.graphqlVariables ?? '{\n  \n}',
    auth: req.auth || defaultAuth(),
    createdAt: req.createdAt || Date.now(),
  };
}
