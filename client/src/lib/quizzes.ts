export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  correctId: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  category: string;
  questions: QuizQuestion[];
  passingScore: number;
}

export const QUIZZES: Quiz[] = [
  {
    id: 'http-basics',
    title: 'HTTP Temelleri',
    description: 'GET, POST, status code ve temel kavramlar',
    category: 'Temel',
    passingScore: 70,
    questions: [
      {
        id: 'q1',
        question: 'GET metodu ne işe yarar?',
        options: [
          { id: 'a', text: 'Sunucudan veri okumak' },
          { id: 'b', text: 'Yeni veri oluşturmak' },
          { id: 'c', text: 'Veri silmek' },
          { id: 'd', text: 'Sunucuyu yeniden başlatmak' },
        ],
        correctId: 'a',
        explanation: 'GET sadece veri okur, sunucuda değişiklik yapmaz. Tarayıcı adres çubuğu da GET yapar.',
        difficulty: 'easy',
      },
      {
        id: 'q2',
        question: '200 status code ne anlama gelir?',
        options: [
          { id: 'a', text: 'Hata oluştu' },
          { id: 'b', text: 'İstek başarılı' },
          { id: 'c', text: 'Sayfa bulunamadı' },
          { id: 'd', text: 'Giriş gerekli' },
        ],
        correctId: 'b',
        explanation: '2xx kodları başarı demek. 200 OK en yaygın başarı kodu.',
        difficulty: 'easy',
      },
      {
        id: 'q3',
        question: 'POST metodu ne zaman kullanılır?',
        options: [
          { id: 'a', text: 'Veri listelemek için' },
          { id: 'b', text: 'Yeni kayıt oluşturmak için' },
          { id: 'c', text: 'Header okumak için' },
          { id: 'd', text: 'DNS sorgusu için' },
        ],
        correctId: 'b',
        explanation: 'POST sunucuya yeni veri gönderir — kayıt, form submit, dosya upload.',
        difficulty: 'easy',
      },
      {
        id: 'q4',
        question: '404 Not Found ne demek?',
        options: [
          { id: 'a', text: 'Sunucu patladı' },
          { id: 'b', text: 'İnternet yok' },
          { id: 'c', text: 'Endpoint/URL bulunamadı' },
          { id: 'd', text: 'Token geçersiz' },
        ],
        correctId: 'c',
        explanation: '404 = bu URL path\'te bir endpoint yok. Yazım hatası veya silinmiş endpoint.',
        difficulty: 'easy',
      },
      {
        id: 'q5',
        question: 'HTTP header ne işe yarar?',
        options: [
          { id: 'a', text: 'Sadece dekorasyon' },
          { id: 'b', text: 'İstek/yanıt hakkında meta bilgi taşır' },
          { id: 'c', text: 'URL\'yi değiştirir' },
          { id: 'd', text: 'Sunucuyu kapatır' },
        ],
        correctId: 'b',
        explanation: 'Header\'lar Content-Type, Authorization, Cache-Control gibi ek bilgiler taşır.',
        difficulty: 'medium',
      },
    ],
  },
  {
    id: 'auth-cors',
    title: 'Auth & CORS',
    description: 'Kimlik doğrulama ve tarayıcı güvenliği',
    category: 'Güvenlik',
    passingScore: 70,
    questions: [
      {
        id: 'q1',
        question: '401 ve 403 arasındaki fark nedir?',
        options: [
          { id: 'a', text: 'Aynı şey' },
          { id: 'b', text: '401=kimlik yok, 403=yetki yok' },
          { id: 'c', text: '401=sunucu hatası, 403=client hatası' },
          { id: 'd', text: '401=POST, 403=GET' },
        ],
        correctId: 'b',
        explanation: '401 Unauthorized = tanınmıyorsun. 403 Forbidden = tanınıyorsun ama yetkin yok.',
        difficulty: 'medium',
      },
      {
        id: 'q2',
        question: 'Bearer Token nereye eklenir?',
        options: [
          { id: 'a', text: 'URL\'ye query param olarak' },
          { id: 'b', text: 'Authorization header\'ına' },
          { id: 'c', text: 'Body\'ye JSON olarak' },
          { id: 'd', text: 'Cookie\'ye otomatik' },
        ],
        correctId: 'b',
        explanation: 'Authorization: Bearer <token> formatında header\'a eklenir.',
        difficulty: 'easy',
      },
      {
        id: 'q3',
        question: 'CORS hatası neden olur?',
        options: [
          { id: 'a', text: 'Sunucu kapalı' },
          { id: 'b', text: 'Tarayıcı cross-origin isteği engeller' },
          { id: 'c', text: 'JSON bozuk' },
          { id: 'd', text: 'Token süresi dolmuş' },
        ],
        correctId: 'b',
        explanation: 'Tarayıcı Same-Origin Policy uygular. Farklı domain\'e doğrudan fetch CORS gerektirir.',
        difficulty: 'medium',
      },
      {
        id: 'q4',
        question: 'Postwoman CORS\'u nasıl aşar?',
        options: [
          { id: 'a', text: 'Tarayıcı ayarlarını değiştirir' },
          { id: 'b', text: 'Proxy sunucu üzerinden istek atar' },
          { id: 'c', text: 'CORS\'u devre dışı bırakır' },
          { id: 'd', text: 'Sadece GET destekler' },
        ],
        correctId: 'b',
        explanation: 'İstek browser→proxy→API şeklinde gider. Proxy server-side olduğu için CORS yok.',
        difficulty: 'medium',
      },
      {
        id: 'q5',
        question: 'JWT token hangi bilgileri içerebilir?',
        options: [
          { id: 'a', text: 'Sadece şifre' },
          { id: 'b', text: 'Kullanıcı id, rol, süre (exp) gibi claims' },
          { id: 'c', text: 'Sadece IP adresi' },
          { id: 'd', text: 'HTML kodu' },
        ],
        correctId: 'b',
        explanation: 'JWT payload kısmında sub, exp, roles gibi claims barındırır. jwt.io ile decode edebilirsin.',
        difficulty: 'hard',
      },
    ],
  },
  {
    id: 'json-rest',
    title: 'JSON & REST',
    description: 'Veri formatı ve API mimarisi',
    category: 'Veri',
    passingScore: 70,
    questions: [
      {
        id: 'q1',
        question: 'Geçerli JSON hangisi?',
        options: [
          { id: 'a', text: '{name: "Ali"}' },
          { id: 'b', text: '{"name": "Ali", "age": 25}' },
          { id: 'c', text: "{'name': 'Ali'}" },
          { id: 'd', text: '{name: "Ali",}' },
        ],
        correctId: 'b',
        explanation: 'JSON\'da key\'ler çift tırnak içinde, trailing comma yasak, tek tırnak kullanılmaz.',
        difficulty: 'easy',
      },
      {
        id: 'q2',
        question: 'REST API\'de /users/1 ne temsil eder?',
        options: [
          { id: 'a', text: '1. kullanıcı kaynağı' },
          { id: 'b', text: '1 tane user endpoint\'i' },
          { id: 'c', text: '1. sayfa' },
          { id: 'd', text: 'Hata kodu' },
        ],
        correctId: 'a',
        explanation: 'REST\'te URL\'ler kaynakları temsil eder. /users/1 = id\'si 1 olan kullanıcı.',
        difficulty: 'easy',
      },
      {
        id: 'q3',
        question: 'Content-Type: application/json ne demek?',
        options: [
          { id: 'a', text: 'Yanıt HTML' },
          { id: 'b', text: 'Body JSON formatında' },
          { id: 'c', text: 'Dosya upload' },
          { id: 'd', text: 'Şifreli veri' },
        ],
        correctId: 'b',
        explanation: 'Bu header gönderilen/alınan body\'nin JSON olduğunu bildirir.',
        difficulty: 'easy',
      },
      {
        id: 'q4',
        question: '{{baseUrl}} ne işe yarar?',
        options: [
          { id: 'a', text: 'Regex pattern' },
          { id: 'b', text: 'Environment variable placeholder' },
          { id: 'c', text: 'Yorum satırı' },
          { id: 'd', text: 'Hata mesajı' },
        ],
        correctId: 'b',
        explanation: 'Postwoman environment variable syntax. Gönderirken gerçek değerle değiştirilir.',
        difficulty: 'medium',
      },
      {
        id: 'q5',
        question: 'CRUD hangi HTTP metodlarına karşılık gelir?',
        options: [
          { id: 'a', text: 'Create=POST, Read=GET, Update=PUT/PATCH, Delete=DELETE' },
          { id: 'b', text: 'Hepsi POST' },
          { id: 'c', text: 'Create=GET, Read=POST' },
          { id: 'd', text: 'Sadece DELETE' },
        ],
        correctId: 'a',
        explanation: 'CRUD = Create Read Update Delete. REST API\'nin temel operasyonları.',
        difficulty: 'medium',
      },
    ],
  },
];
