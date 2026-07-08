import type { ApiRequest } from '../types';
import { createKeyValue } from '../utils';
import { defaultAuth } from './auth';

export interface SampleApi {
  id: string;
  name: string;
  description: string;
  category: string;
  baseUrl: string;
  requests: Partial<ApiRequest>[];
}

export const SAMPLE_APIS: SampleApi[] = [
  {
    id: 'jsonplaceholder',
    name: 'JSONPlaceholder',
    description: 'Ücretsiz fake REST API — öğrenmek için mükemmel. Gerçek veri döner ama kayıt oluşturmaz.',
    category: 'Practice',
    baseUrl: 'https://jsonplaceholder.typicode.com',
    requests: [
      {
        name: 'Tüm Postlar',
        method: 'GET',
        url: 'https://jsonplaceholder.typicode.com/posts',
        bodyType: 'none',
      },
      {
        name: 'Tek Post',
        method: 'GET',
        url: 'https://jsonplaceholder.typicode.com/posts/1',
        bodyType: 'none',
      },
      {
        name: 'Yeni Post',
        method: 'POST',
        url: 'https://jsonplaceholder.typicode.com/posts',
        bodyType: 'json',
        body: '{\n  "title": "Başlık",\n  "body": "İçerik",\n  "userId": 1\n}',
        headers: [createKeyValue('Content-Type', 'application/json')],
      },
      {
        name: 'Kullanıcılar',
        method: 'GET',
        url: 'https://jsonplaceholder.typicode.com/users',
        bodyType: 'none',
      },
      {
        name: 'Yorumlar (3 adet)',
        method: 'GET',
        url: 'https://jsonplaceholder.typicode.com/comments',
        params: [createKeyValue('_limit', '3')],
        bodyType: 'none',
      },
    ],
  },
  {
    id: 'httpbin',
    name: 'HTTPBin',
    description: 'HTTP isteklerini test etmek için tasarlanmış API. Auth, headers, method testleri.',
    category: 'Testing',
    baseUrl: 'https://httpbin.org',
    requests: [
      {
        name: 'GET Test',
        method: 'GET',
        url: 'https://httpbin.org/get',
        bodyType: 'none',
      },
      {
        name: 'POST Test',
        method: 'POST',
        url: 'https://httpbin.org/post',
        bodyType: 'json',
        body: '{\n  "message": "hello"\n}',
        headers: [createKeyValue('Content-Type', 'application/json')],
      },
      {
        name: 'Bearer Auth',
        method: 'GET',
        url: 'https://httpbin.org/bearer',
        bodyType: 'none',
        auth: { ...defaultAuth(), type: 'bearer', bearerToken: 'test-token' },
      },
      {
        name: 'Status 418 ☕',
        method: 'GET',
        url: 'https://httpbin.org/status/418',
        bodyType: 'none',
      },
      {
        name: 'Delay 2sn',
        method: 'GET',
        url: 'https://httpbin.org/delay/2',
        bodyType: 'none',
      },
    ],
  },
  {
    id: 'pokeapi',
    name: 'PokéAPI',
    description: 'Pokemon veritabanı API — eğlenceli ve gerçek dünya örneği.',
    category: 'Fun',
    baseUrl: 'https://pokeapi.co/api/v2',
    requests: [
      {
        name: 'Pikachu',
        method: 'GET',
        url: 'https://pokeapi.co/api/v2/pokemon/pikachu',
        bodyType: 'none',
      },
      {
        name: 'İlk 20 Pokemon',
        method: 'GET',
        url: 'https://pokeapi.co/api/v2/pokemon',
        params: [createKeyValue('limit', '20')],
        bodyType: 'none',
      },
    ],
  },
  {
    id: 'catfacts',
    name: 'Cat Facts',
    description: 'Rastgele kedi bilgisi API — basit GET örneği.',
    category: 'Fun',
    baseUrl: 'https://catfact.ninja',
    requests: [
      {
        name: 'Rastgele Fact',
        method: 'GET',
        url: 'https://catfact.ninja/fact',
        bodyType: 'none',
      },
    ],
  },
  {
    id: 'github',
    name: 'GitHub API',
    description: 'Gerçek dünya API örneği. Public endpoint\'ler token gerektirmez.',
    category: 'Real World',
    baseUrl: 'https://api.github.com',
    requests: [
      {
        name: 'Repo Bilgisi',
        method: 'GET',
        url: 'https://api.github.com/repos/facebook/react',
        bodyType: 'none',
        headers: [createKeyValue('Accept', 'application/vnd.github+json')],
      },
      {
        name: 'Kullanıcı Profili',
        method: 'GET',
        url: 'https://api.github.com/users/octocat',
        bodyType: 'none',
      },
    ],
  },
];
