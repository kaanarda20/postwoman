import type { ApiRequest } from '../types';
import { createKeyValue, generateId } from '../utils';
import { defaultAuth } from './auth';

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  tip: string;
  highlight?: 'url' | 'method' | 'headers' | 'body' | 'send' | 'response';
  action?: 'set_request' | 'send' | 'observe';
  requestPatch?: Partial<ApiRequest>;
}

export interface Tutorial {
  id: string;
  title: string;
  description: string;
  duration: string;
  difficulty: 'beginner' | 'intermediate';
  steps: TutorialStep[];
}

export const TUTORIALS: Tutorial[] = [
  {
    id: 'first-request',
    title: 'İlk API İsteğin',
    description: 'Sıfırdan bir GET isteği atıp yanıtı okumayı öğren.',
    duration: '5 dk',
    difficulty: 'beginner',
    steps: [
      {
        id: 's1',
        title: 'URL nedir?',
        description:
          'API adresini URL barına yazıyoruz. Bu, sunucudaki bir kapı numarası gibi — hangi veriyi istediğini söylüyorsun.',
        tip: 'Test için ücretsiz JSONPlaceholder API kullanıyoruz — gerçek bir API!',
        highlight: 'url',
        action: 'set_request',
        requestPatch: {
          name: 'İlk İsteğim',
          method: 'GET',
          url: 'https://jsonplaceholder.typicode.com/posts/1',
          bodyType: 'none',
        },
      },
      {
        id: 's2',
        title: 'GET metodu',
        description:
          'GET = "bana veri göster" demek. Okuma işlemi — sunucuda hiçbir şey değişmez. Tarayıcı adres çubuğu da GET yapar.',
        tip: 'POST oluşturur, GET okur, PUT günceller, DELETE siler.',
        highlight: 'method',
        action: 'set_request',
        requestPatch: { method: 'GET' },
      },
      {
        id: 's3',
        title: 'Send butonuna bas!',
        description:
          'Her şey hazır. Send\'e tıkla veya Cmd+Enter kullan. İstek sunucuya gidecek ve cevap alt panelde görünecek.',
        tip: 'İstek önce Postwoman proxy\'sine gider, oradan API\'ye — CORS sorunu olmaz.',
        highlight: 'send',
        action: 'send',
      },
      {
        id: 's4',
        title: 'Yanıtı oku',
        description:
          'Yeşil 200 OK = başarılı! Body sekmesinde JSON veri görürsün. userId, id, title, body alanları var.',
        tip: '200 = başarı, 404 = bulunamadı, 500 = sunucu hatası. Status code\'u ezberle!',
        highlight: 'response',
        action: 'observe',
      },
      {
        id: 's5',
        title: 'Headers sekmesine bak',
        description:
          'Headers, sunucunun gönderdiği meta bilgiler. content-type: application/json → body JSON formatında.',
        tip: 'X-RateLimit-*, Cache-Control gibi header\'lar da önemli bilgiler taşır.',
        highlight: 'response',
        action: 'observe',
      },
    ],
  },
  {
    id: 'post-request',
    title: 'POST ile Veri Gönder',
    description: 'Body ile yeni veri oluşturmayı öğren.',
    duration: '7 dk',
    difficulty: 'beginner',
    steps: [
      {
        id: 's1',
        title: 'POST metodunu seç',
        description: 'POST = sunucuya yeni veri göndermek. Yeni kullanıcı kaydı, yeni post oluşturma gibi.',
        tip: 'GET body göndermez, POST gönderir.',
        highlight: 'method',
        action: 'set_request',
        requestPatch: {
          name: 'Yeni Post Oluştur',
          method: 'POST',
          url: 'https://jsonplaceholder.typicode.com/posts',
          bodyType: 'json',
          body: '{\n  "title": "Merhaba Dünya",\n  "body": "İlk API postum!",\n  "userId": 1\n}',
          headers: [
            createKeyValue('Content-Type', 'application/json'),
          ],
        },
      },
      {
        id: 's2',
        title: 'JSON Body yaz',
        description:
          'Body sekmesinde JSON formatında veri gönderiyoruz. Süslü parantez {}, key-value çiftleri, çift tırnak zorunlu.',
        tip: 'Son elemandan sonra virgül koyma! {"a": 1,} ← hatalı',
        highlight: 'body',
        action: 'set_request',
      },
      {
        id: 's3',
        title: 'Content-Type header',
        description:
          'Sunucuya "gönderdiğim veri JSON formatında" diyoruz. Bu header olmadan sunucu veriyi anlayamayabilir.',
        tip: 'application/json en yaygın. Form için: application/x-www-form-urlencoded',
        highlight: 'headers',
        action: 'set_request',
      },
      {
        id: 's4',
        title: 'Gönder ve sonucu gör',
        description:
          '201 Created veya 200 OK almalısın. Yanıtta oluşturulan kaydın id\'si döner.',
        tip: 'JSONPlaceholder gerçekte kayıt oluşturmaz ama 201 döner — öğrenmek için ideal.',
        highlight: 'send',
        action: 'send',
      },
    ],
  },
  {
    id: 'auth-basics',
    title: 'Authentication Temelleri',
    description: 'Bearer token ile kimlik doğrulamayı öğren.',
    duration: '8 dk',
    difficulty: 'intermediate',
    steps: [
      {
        id: 's1',
        title: 'Korumalı endpoint',
        description: 'Bazı API\'ler token olmadan çalışmaz. Önce tokensız deneyelim — 401 alacağız.',
        tip: '401 = "kim olduğunu bilmiyorum", 403 = "tanıyorum ama yetkin yok"',
        highlight: 'url',
        action: 'set_request',
        requestPatch: {
          name: 'Auth Testi',
          method: 'GET',
          url: 'https://httpbin.org/bearer',
          bodyType: 'none',
          auth: defaultAuth(),
        },
      },
      {
        id: 's2',
        title: '401 Unauthorized',
        description: 'Send\'e bas — 401 hatası alacaksın. Açıklama sekmesinde Junior rehberi oku!',
        tip: 'Hata öğrenmenin parçası — korkma, Açıklama sekmesine bak.',
        highlight: 'send',
        action: 'send',
      },
      {
        id: 's3',
        title: 'Bearer Token ekle',
        description: 'Auth sekmesinden Bearer Token seç ve "test-token" yaz. Tekrar gönder.',
        tip: 'Gerçek hayatta bu token login API\'sinden gelir.',
        highlight: 'headers',
        action: 'set_request',
        requestPatch: {
          auth: { ...defaultAuth(), type: 'bearer', bearerToken: 'test-token' },
        },
      },
      {
        id: 's4',
        title: '200 OK!',
        description: 'Token ile istek başarılı. Yanıtta authenticated: true ve token değerini görürsün.',
        tip: 'Token\'ları asla GitHub\'a commit etme — environment variable kullan.',
        highlight: 'send',
        action: 'send',
      },
    ],
  },
  {
    id: 'query-params',
    title: 'Query Parametreleri',
    description: 'URL ile filtreleme ve sayfalama.',
    duration: '5 dk',
    difficulty: 'beginner',
    steps: [
      {
        id: 's1',
        title: 'Params sekmesi',
        description: 'URL\'ye ?page=1&limit=5 gibi parametreler ekler. Filtreleme, sayfalama, arama için kullanılır.',
        tip: 'GET isteklerinde en sık kullanılan özellik.',
        highlight: 'url',
        action: 'set_request',
        requestPatch: {
          name: 'Sayfalama',
          method: 'GET',
          url: 'https://jsonplaceholder.typicode.com/posts',
          params: [
            createKeyValue('_limit', '3'),
          ],
          bodyType: 'none',
        },
      },
      {
        id: 's2',
        title: 'Gönder ve karşılaştır',
        description: 'Sadece 3 post dönecek. _limit parametresini 5 yap ve tekrar dene — farkı gör.',
        tip: 'Her API farklı parametre isimleri kullanır: page/limit, offset/count, skip/take',
        highlight: 'send',
        action: 'send',
      },
    ],
  },
];

export function createRequestFromTutorial(step: TutorialStep): Partial<ApiRequest> | null {
  if (!step.requestPatch) return null;
  return {
    id: generateId(),
    ...step.requestPatch,
    params: step.requestPatch.params || [createKeyValue()],
    headers: step.requestPatch.headers || [createKeyValue()],
    formFields: [createKeyValue()],
    graphqlVariables: '{\n  \n}',
    auth: step.requestPatch.auth || defaultAuth(),
    createdAt: Date.now(),
  };
}
