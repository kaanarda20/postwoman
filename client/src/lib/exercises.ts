import type { ApiRequest } from '../types';
import { createKeyValue } from '../utils';
import { defaultAuth } from './auth';

export interface Exercise {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  goal: string;
  hints: string[];
  check: (request: ApiRequest, response: { status: number; body: unknown } | null) => boolean;
  successMessage: string;
  starterRequest: Partial<ApiRequest>;
}

export const EXERCISES: Exercise[] = [
  {
    id: 'ex-1',
    title: 'İlk GET İsteği',
    description: 'JSONPlaceholder\'dan bir post getir.',
    difficulty: 'easy',
    goal: 'GET isteği at ve 200 OK al',
    hints: [
      'Method olarak GET seç',
      'URL: https://jsonplaceholder.typicode.com/posts/1',
      'Send butonuna bas',
    ],
    check: (_req, res) => res?.status === 200,
    successMessage: 'Harika! İlk başarılı API isteğini attın! 🎉',
    starterRequest: {
      name: 'Alıştırma 1',
      method: 'GET',
      url: '',
      bodyType: 'none',
      auth: defaultAuth(),
    },
  },
  {
    id: 'ex-2',
    title: '10 Post Listele',
    description: 'Query parameter ile sadece 10 post getir.',
    difficulty: 'easy',
    goal: 'Response body\'de tam 10 eleman olmalı',
    hints: [
      'URL: https://jsonplaceholder.typicode.com/posts',
      'Params sekmesine _limit = 10 ekle',
      'GET metodu kullan',
    ],
    check: (_req, res) => {
      if (!res || res.status !== 200) return false;
      return Array.isArray(res.body) && res.body.length === 10;
    },
    successMessage: 'Query parameter\'ı öğrendin! Sayfalama böyle çalışır.',
    starterRequest: {
      name: 'Alıştırma 2',
      method: 'GET',
      url: 'https://jsonplaceholder.typicode.com/posts',
      params: [createKeyValue()],
      bodyType: 'none',
      auth: defaultAuth(),
    },
  },
  {
    id: 'ex-3',
    title: 'Yeni Post Oluştur',
    description: 'POST ile yeni bir blog yazısı oluştur.',
    difficulty: 'medium',
    goal: 'POST isteği at ve 201 Created al',
    hints: [
      'Method: POST',
      'URL: https://jsonplaceholder.typicode.com/posts',
      'Body (JSON): {"title": "Test", "body": "İçerik", "userId": 1}',
      'Content-Type: application/json header ekle',
    ],
    check: (req, res) => req.method === 'POST' && res?.status === 201,
    successMessage: 'POST isteği ustası oldun! Veri oluşturmayı öğrendin.',
    starterRequest: {
      name: 'Alıştırma 3',
      method: 'POST',
      url: 'https://jsonplaceholder.typicode.com/posts',
      bodyType: 'json',
      body: '{\n  "title": "",\n  "body": "",\n  "userId": 1\n}',
      headers: [createKeyValue('Content-Type', 'application/json')],
      auth: defaultAuth(),
    },
  },
  {
    id: 'ex-4',
    title: '404 Yakala',
    description: 'Var olmayan bir endpoint\'e istek at ve 404 al.',
    difficulty: 'easy',
    goal: '404 Not Found status code al',
    hints: [
      'Var olmayan bir URL dene',
      'https://jsonplaceholder.typicode.com/nonexistent',
      '404 hata değil — sunucunun "böyle bir şey yok" demesi',
    ],
    check: (_req, res) => res?.status === 404,
    successMessage: '404\'ü bilinçli aldın! Hata kodlarını anlamak önemli.',
    starterRequest: {
      name: 'Alıştırma 4',
      method: 'GET',
      url: 'https://jsonplaceholder.typicode.com/',
      bodyType: 'none',
      auth: defaultAuth(),
    },
  },
  {
    id: 'ex-5',
    title: 'Bearer Token',
    description: 'Token ile kimlik doğrulamayı dene.',
    difficulty: 'medium',
    goal: 'httpbin.org/bearer\'a token ile 200 al',
    hints: [
      'URL: https://httpbin.org/bearer',
      'Auth sekmesi → Bearer Token → test-token',
      'Tokensız 401, tokenlı 200 alırsın',
    ],
    check: (req, res) =>
      req.auth.type === 'bearer' && req.auth.bearerToken.length > 0 && res?.status === 200,
    successMessage: 'Authentication tamam! Gerçek API\'lerde login sonrası token alırsın.',
    starterRequest: {
      name: 'Alıştırma 5',
      method: 'GET',
      url: 'https://httpbin.org/bearer',
      bodyType: 'none',
      auth: defaultAuth(),
    },
  },
  {
    id: 'ex-6',
    title: 'Kullanıcı Sil',
    description: 'DELETE metodu ile kayıt sil.',
    difficulty: 'medium',
    goal: 'DELETE isteği at ve 200 al',
    hints: [
      'Method: DELETE',
      'URL: https://jsonplaceholder.typicode.com/posts/1',
      'DELETE body gerektirmez',
    ],
    check: (req, res) => req.method === 'DELETE' && res?.status === 200,
    successMessage: 'CRUD tamamlandı! Create-Read-Update-Delete\'in D\'sini yaptın.',
    starterRequest: {
      name: 'Alıştırma 6',
      method: 'DELETE',
      url: 'https://jsonplaceholder.typicode.com/posts/1',
      bodyType: 'none',
      auth: defaultAuth(),
    },
  },
];
