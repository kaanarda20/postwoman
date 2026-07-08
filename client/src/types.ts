export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

export type BodyType = 'none' | 'json' | 'text' | 'form' | 'graphql';

export type AuthType = 'none' | 'bearer' | 'basic' | 'apikey';

export type ApiKeyPlacement = 'header' | 'query';

export type RequestTabId = 'params' | 'headers' | 'body' | 'auth';

export type Theme = 'dark' | 'light';

export interface KeyValue {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export interface AuthConfig {
  type: AuthType;
  bearerToken: string;
  username: string;
  password: string;
  apiKeyName: string;
  apiKeyValue: string;
  apiKeyPlacement: ApiKeyPlacement;
}

export interface ApiRequest {
  id: string;
  name: string;
  method: HttpMethod;
  url: string;
  params: KeyValue[];
  headers: KeyValue[];
  formFields: KeyValue[];
  bodyType: BodyType;
  body: string;
  graphqlVariables: string;
  auth: AuthConfig;
  createdAt: number;
}

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: unknown;
  duration: number;
  size: number;
  error?: string;
  errorCode?: string;
}

export interface CollectionFolder {
  id: string;
  name: string;
  requests: ApiRequest[];
}

export interface Collection {
  id: string;
  name: string;
  folders: CollectionFolder[];
  requests: ApiRequest[];
  createdAt: number;
}

export interface Environment {
  id: string;
  name: string;
  variables: KeyValue[];
}

export interface HistoryEntry {
  id: string;
  request: ApiRequest;
  response: ApiResponse;
  timestamp: number;
}

export interface RequestTabState {
  id: string;
  request: ApiRequest;
  response: ApiResponse | null;
  loading: boolean;
  requestTab: RequestTabId;
}

export interface ExportData {
  version: string;
  collections: Collection[];
  environments: Environment[];
  exportedAt: number;
}

export type CodeSnippetLang = 'curl' | 'fetch' | 'axios' | 'python' | 'go';
