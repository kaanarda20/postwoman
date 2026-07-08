export interface GlossaryTerm {
  id: string;
  term: string;
  short: string;
  explanation: string;
  example: string;
  related: string[];
  category: 'http' | 'api' | 'auth' | 'data' | 'network';
}

export const GLOSSARY: GlossaryTerm[] = [
  {
    id: 'api',
    term: 'API',
    short: 'Application Programming Interface',
    explanation:
      'İki yazılımın birbiriyle konuşmasını sağlayan arayüz. Restoran menüsü gibi: menüde ne var görürsün, garsona (API) sipariş verirsin, mutfak (sunucu) hazırlar.',
    example: 'Twitter API ile tweet atabilirsin, hava durumu API ile sıcaklık öğrenebilirsin.',
    related: ['endpoint', 'rest', 'json'],
    category: 'api',
  },
  {
    id: 'endpoint',
    term: 'Endpoint',
    short: 'API adresi',
    explanation:
      'API\'nin belirli bir işlevi yerine getirdiği URL adresi. Her endpoint farklı bir iş yapar.',
    example: 'GET /users → kullanıcı listesi, POST /users → yeni kullanıcı oluştur',
    related: ['url', 'method', 'rest'],
    category: 'api',
  },
  {
    id: 'method',
    term: 'HTTP Method',
    short: 'İstek tipi',
    explanation:
      'Sunucuya ne yapmak istediğini söyleyen fiil. GET=oku, POST=oluştur, PUT=güncelle, DELETE=sil.',
    example: 'GET https://api.example.com/users/1 → 1 numaralı kullanıcıyı getir',
    related: ['get', 'post', 'rest'],
    category: 'http',
  },
  {
    id: 'get',
    term: 'GET',
    short: 'Veri oku',
    explanation: 'Sunucudan veri almak için kullanılır. Body gönderilmez. Tarayıcı adres çubuğu GET yapar.',
    example: 'GET /posts/1 → 1 numaralı blog yazısını getir',
    related: ['method', 'endpoint'],
    category: 'http',
  },
  {
    id: 'post',
    term: 'POST',
    short: 'Veri oluştur',
    explanation: 'Sunucuya yeni veri göndermek için kullanılır. Form submit, kayıt ol, yeni post oluştur.',
    example: 'POST /users body: {"name": "Ali"} → yeni kullanıcı oluştur',
    related: ['method', 'body', 'json'],
    category: 'http',
  },
  {
    id: 'header',
    term: 'Header',
    short: 'İstek meta bilgisi',
    explanation:
      'İsteğin "zarfı" — kim olduğun, hangi dilde cevap istediğin, veri formatı gibi ek bilgiler.',
    example: 'Authorization: Bearer token123, Content-Type: application/json',
    related: ['auth', 'content-type'],
    category: 'http',
  },
  {
    id: 'body',
    term: 'Body',
    short: 'İstek gövdesi',
    explanation: 'POST/PUT isteklerinde sunucuya gönderdiğin asıl veri. Mektubun içeriği gibi.',
    example: '{"title": "Merhaba", "body": "İlk blog yazım"}',
    related: ['json', 'post'],
    category: 'http',
  },
  {
    id: 'json',
    term: 'JSON',
    short: 'JavaScript Object Notation',
    explanation:
      'Veri alışverişi için kullanılan metin formatı. Key-value çiftleri. JavaScript objesine çok benzer.',
    example: '{"name": "Ayşe", "age": 25, "active": true}',
    related: ['body', 'api'],
    category: 'data',
  },
  {
    id: 'status-code',
    term: 'Status Code',
    short: 'Durum kodu',
    explanation:
      'Sunucunun cevabının özeti — 3 haneli sayı. 2xx=başarılı, 4xx=senin hatan, 5xx=sunucu hatası.',
    example: '200 OK = başarılı, 404 Not Found = bulunamadı, 401 Unauthorized = giriş gerekli',
    related: ['response', 'error'],
    category: 'http',
  },
  {
    id: 'cors',
    term: 'CORS',
    short: 'Cross-Origin Resource Sharing',
    explanation:
      'Tarayıcı güvenlik kuralı. Bir web sitesinin başka bir sitedeki API\'ye doğrudan erişimini kısıtlar.',
    example: 'localhost:5173\'ten api.twitter.com\'a doğrudan fetch → CORS hatası alabilirsin',
    related: ['fetch', 'proxy'],
    category: 'network',
  },
  {
    id: 'fetch',
    term: 'fetch()',
    short: 'JavaScript istek fonksiyonu',
    explanation:
      'Tarayıcıda HTTP isteği atmak için kullanılan modern JavaScript fonksiyonu. Postwoman bunu kullanır.',
    example: 'const res = await fetch("https://api.example.com/users")',
    related: ['api', 'promise'],
    category: 'api',
  },
  {
    id: 'rest',
    term: 'REST',
    short: 'Representational State Transfer',
    explanation:
      'API tasarım stili. URL\'ler kaynakları temsil eder, HTTP metodları işlemleri. En yaygın API mimarisi.',
    example: 'GET /users, POST /users, PUT /users/1, DELETE /users/1',
    related: ['api', 'endpoint', 'method'],
    category: 'api',
  },
  {
    id: 'auth',
    term: 'Authentication',
    short: 'Kimlik doğrulama',
    explanation: 'API\'ye kim olduğunu kanıtlama. Bearer token, API key veya kullanıcı adı/şifre ile yapılır.',
    example: 'Authorization: Bearer eyJhbGciOiJIUzI1NiIs...',
    related: ['header', 'bearer', 'jwt'],
    category: 'auth',
  },
  {
    id: 'bearer',
    term: 'Bearer Token',
    short: 'Taşıyıcı jeton',
    explanation: 'Login sonrası alınan gizli anahtar. Her istekte Authorization header\'ında gönderilir.',
    example: 'Authorization: Bearer abc123xyz',
    related: ['auth', 'jwt', 'header'],
    category: 'auth',
  },
  {
    id: 'jwt',
    term: 'JWT',
    short: 'JSON Web Token',
    explanation:
      'İçinde kullanıcı bilgisi ve süre barındıran imzalı token. Üç bölüm: header.payload.signature',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0In0.signature',
    related: ['bearer', 'auth'],
    category: 'auth',
  },
  {
    id: 'query-param',
    term: 'Query Parameter',
    short: 'URL parametresi',
    explanation: 'URL sonundaki ? ile başlayan filtre/arama parametreleri. GET isteklerinde sık kullanılır.',
    example: '/users?page=1&limit=10&search=ali',
    related: ['get', 'url'],
    category: 'http',
  },
  {
    id: 'content-type',
    term: 'Content-Type',
    short: 'Veri formatı bildirimi',
    explanation: 'Gönderdiğin veya beklediğin verinin formatını belirten header.',
    example: 'Content-Type: application/json → body JSON formatında',
    related: ['header', 'json'],
    category: 'http',
  },
  {
    id: 'proxy',
    term: 'Proxy',
    short: 'Aracı sunucu',
    explanation:
      'Senin adına istek atan aracı. Postwoman proxy\'si CORS sorununu çözer — istek önce proxy\'ye, oradan API\'ye gider.',
    example: 'Browser → localhost:3001/proxy → api.example.com',
    related: ['cors', 'fetch'],
    category: 'network',
  },
  {
    id: 'environment',
    term: 'Environment',
    short: 'Ortam değişkenleri',
    explanation:
      'Dev/staging/production gibi farklı ortamlar için değişkenler. {{baseUrl}} ile URL\'de kullanılır.',
    example: 'Development: baseUrl=https://dev.api.com, Production: baseUrl=https://api.com',
    related: ['variable', 'url'],
    category: 'api',
  },
  {
    id: 'graphql',
    term: 'GraphQL',
    short: 'Sorgu dili',
    explanation: 'REST alternatifi. Tek endpoint\'ten istediğin alanları seçerek veri çekersin.',
    example: 'query { user(id: 1) { name email } }',
    related: ['api', 'rest'],
    category: 'api',
  },
];
