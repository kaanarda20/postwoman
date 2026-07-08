export interface VideoLesson {
  id: string;
  title: string;
  description: string;
  duration: string;
  category: string;
  topics: string[];
  videoId: string;
  keyTakeaways: string[];
  relatedTutorial?: string;
}

export const VIDEO_LESSONS: VideoLesson[] = [
  {
    id: 'what-is-api',
    title: 'API Nedir?',
    description: 'API kavramını sıfırdan öğren — restoran analojisiyle.',
    duration: '6 dk',
    category: 'Temel',
    videoId: 'GZvSYJDk-us',
    topics: ['API', 'Endpoint', 'Client-Server'],
    keyTakeaways: [
      'API = iki yazılımın konuşma dili',
      'Client istek atar, Server cevap verir',
      'Menü = endpoint listesi gibi düşün',
    ],
    relatedTutorial: 'first-request',
  },
  {
    id: 'http-methods',
    title: 'HTTP Metodları',
    description: 'GET, POST, PUT, PATCH, DELETE ne zaman kullanılır?',
    duration: '8 dk',
    category: 'HTTP',
    videoId: '0OrmKCB0rfY',
    topics: ['GET', 'POST', 'PUT', 'DELETE', 'CRUD'],
    keyTakeaways: [
      'GET = oku (değiştirmez)',
      'POST = oluştur',
      'PUT/PATCH = güncelle',
      'DELETE = sil',
    ],
    relatedTutorial: 'post-request',
  },
  {
    id: 'status-codes',
    title: 'Status Code\'lar',
    description: '200, 404, 401, 500... Hangisi ne demek?',
    duration: '7 dk',
    category: 'HTTP',
    videoId: '9V-Vng9_WK4',
    topics: ['2xx', '4xx', '5xx', 'Status Code'],
    keyTakeaways: [
      '2xx = başarı',
      '4xx = senin hatan (client)',
      '5xx = sunucu hatası',
      '404 = bulunamadı, 401 = giriş gerekli',
    ],
  },
  {
    id: 'json-explained',
    title: 'JSON Formatı',
    description: 'API\'lerin kullandığı veri formatını öğren.',
    duration: '5 dk',
    category: 'Veri',
    videoId: 'iiADhChRri0',
    topics: ['JSON', 'Key-Value', 'Parse'],
    keyTakeaways: [
      'JSON = JavaScript Object Notation',
      'Key\'ler çift tırnak içinde',
      'API body ve response genelde JSON',
    ],
  },
  {
    id: 'cors-explained',
    title: 'CORS Nedir?',
    description: 'Tarayıcı güvenliği ve CORS hatası neden olur?',
    duration: '6 dk',
    category: 'Güvenlik',
    videoId: '4KHiSt0iXqw',
    topics: ['CORS', 'Same-Origin', 'Proxy'],
    keyTakeaways: [
      'Tarayıcı farklı domain\'e isteği kısıtlar',
      'Sunucu Access-Control-Allow-Origin göndermeli',
      'Postwoman proxy ile CORS\'u aşar',
    ],
  },
  {
    id: 'rest-api',
    title: 'REST API Tasarımı',
    description: 'RESTful API mimarisi ve best practice\'ler.',
    duration: '10 dk',
    category: 'Mimari',
    videoId: '-MTSQjw5DrM',
    topics: ['REST', 'Resource', 'URL Design'],
    keyTakeaways: [
      'URL\'ler kaynakları temsil eder: /users, /posts',
      'HTTP metodu işlemi belirler',
      'Stateless — her istek bağımsız',
    ],
    relatedTutorial: 'query-params',
  },
  {
    id: 'auth-jwt',
    title: 'JWT & Authentication',
    description: 'Token tabanlı kimlik doğrulama nasıl çalışır?',
    duration: '9 dk',
    category: 'Güvenlik',
    videoId: '7Q17ubpLfaA',
    topics: ['JWT', 'Bearer', 'Auth'],
    keyTakeaways: [
      'Login → token al → her istekte gönder',
      'Authorization: Bearer <token>',
      'JWT decode: jwt.io',
    ],
    relatedTutorial: 'auth-basics',
  },
];
