import type { ApiRequest, Collection, Environment } from '../types';
import { createKeyValue, generateId } from '../utils';
import { defaultAuth } from './auth';

interface PostmanHeader {
  key: string;
  value?: string;
  enabled?: boolean;
}

interface PostmanRequest {
  method?: string;
  url?: string | { raw?: string };
  header?: PostmanHeader[];
  body?: { raw?: string; mode?: string };
}

interface PostmanItem {
  name?: string;
  item?: PostmanItem[];
  request?: PostmanRequest;
}

interface PostmanCollectionData {
  info?: { name?: string };
  collection?: { info?: { name?: string }; item?: PostmanItem[] };
  item?: PostmanItem[];
}

interface PostmanEnvironmentData {
  name?: string;
  environment?: { name?: string; values?: PostmanEnvValue[] };
  values?: PostmanEnvValue[];
}

interface PostmanEnvValue {
  key: string;
  value?: string;
  enabled?: boolean;
}

export function importPostmanCollection(data: PostmanCollectionData): Collection[] {
  const items = data.item || data.collection?.item || [];
  const name = data.info?.name || data.collection?.info?.name || 'Imported Collection';

  const collection: Collection = {
    id: generateId(),
    name,
    folders: [],
    requests: [],
    createdAt: Date.now(),
  };

  function processItems(
    itemList: PostmanItem[],
    folder?: { id: string; name: string; requests: ApiRequest[] },
  ) {
    for (const item of itemList) {
      if (item.item) {
        const f = { id: generateId(), name: item.name || 'Folder', requests: [] as ApiRequest[] };
        processItems(item.item, f);
        collection.folders.push(f);
      } else if (item.request) {
        const req = postmanRequestToApiRequest(item);
        if (folder) folder.requests.push(req);
        else collection.requests.push(req);
      }
    }
  }

  processItems(items);
  return [collection];
}

function postmanRequestToApiRequest(item: PostmanItem): ApiRequest {
  const r = item.request!;
  const url = typeof r.url === 'string' ? r.url : r.url?.raw || '';

  const headers = (r.header || [])
    .filter((h) => h.key)
    .map((h) => createKeyValue(h.key, h.value || ''));

  let body = '';
  let bodyType: ApiRequest['bodyType'] = 'none';
  if (r.body?.raw) {
    body = r.body.raw;
    bodyType = r.body.mode === 'raw' ? 'json' : 'text';
  }

  return {
    id: generateId(),
    name: item.name || 'Untitled',
    method: (r.method || 'GET').toUpperCase() as ApiRequest['method'],
    url,
    params: [createKeyValue()],
    headers: headers.length ? headers : [createKeyValue()],
    formFields: [createKeyValue()],
    bodyType,
    body: body || '{\n  \n}',
    graphqlVariables: '{\n  \n}',
    auth: defaultAuth(),
    createdAt: Date.now(),
  };
}

export function importPostmanEnvironment(data: PostmanEnvironmentData): Environment[] {
  const values = data.values || data.environment?.values || [];
  return [
    {
      id: generateId(),
      name: data.name || data.environment?.name || 'Imported Environment',
      variables: values.map((v) => createKeyValue(v.key, v.value || '')),
    },
  ];
}
