export interface StatusCodeInfo {
  code: number;
  name: string;
  emoji: string;
  category: 'success' | 'redirect' | 'client' | 'server';
  junior: string;
  senior: string;
  when: string;
  action: string;
}

export const STATUS_CODES: StatusCodeInfo[] = [
  {
    code: 200,
    name: 'OK',
    emoji: '✅',
    category: 'success',
    junior: 'Her şey yolunda! İstek başarılı, veri geldi.',
    senior: 'Standard success. Response body contains requested representation.',
    when: 'GET veri döndü, POST/PUT güncelleme başarılı',
    action: 'Body\'deki veriyi kullan',
  },
  {
    code: 201,
    name: 'Created',
    emoji: '🆕',
    category: 'success',
    junior: 'Yeni kayıt oluşturuldu! POST isteğin işe yaradı.',
    senior: 'Resource created. Location header may contain new resource URI.',
    when: 'POST ile yeni kayıt oluşturulduğunda',
    action: 'Response\'daki id/location\'ı kaydet',
  },
  {
    code: 204,
    name: 'No Content',
    emoji: '📭',
    category: 'success',
    junior: 'Başarılı ama body boş. Genelde DELETE sonrası.',
    senior: 'Success with empty body. Common for DELETE and PUT without response entity.',
    when: 'DELETE başarılı, body gereksiz',
    action: 'Body bekleme — işlem tamam',
  },
  {
    code: 301,
    name: 'Moved Permanently',
    emoji: '↪️',
    category: 'redirect',
    junior: 'Adres değişmiş, yeni adrese yönlendiriliyorsun.',
    senior: 'Permanent redirect. Update bookmarks/clients to Location header URL.',
    when: 'URL kalıcı olarak değişti',
    action: 'Location header\'daki yeni URL\'yi kullan',
  },
  {
    code: 400,
    name: 'Bad Request',
    emoji: '⚠️',
    category: 'client',
    junior: 'Gönderdiğin veri hatalı. JSON formatını veya zorunlu alanları kontrol et.',
    senior: 'Malformed syntax or failed validation. Check error body for field details.',
    when: 'Body bozuk, eksik alan, yanlış format',
    action: 'Response body\'deki hata mesajını oku ve düzelt',
  },
  {
    code: 401,
    name: 'Unauthorized',
    emoji: '🔑',
    category: 'client',
    junior: 'Giriş yapman lazım! Token yok veya geçersiz.',
    senior: 'Authentication required or failed. Check Authorization header and token expiry.',
    when: 'Token eksik, süresi dolmuş veya yanlış',
    action: 'Auth sekmesinden token ekle veya yenile',
  },
  {
    code: 403,
    name: 'Forbidden',
    emoji: '🚫',
    category: 'client',
    junior: 'Giriş yaptın ama bu işleme yetkin yok.',
    senior: 'Authenticated but insufficient permissions. RBAC/scope issue.',
    when: 'Rol yetersiz, kaynak başkasına ait',
    action: 'Doğru yetkili hesap kullan',
  },
  {
    code: 404,
    name: 'Not Found',
    emoji: '🔍',
    category: 'client',
    junior: 'Bu adres yok. URL\'yi veya endpoint\'i kontrol et.',
    senior: 'No matching route. Typo in path, deprecated endpoint, or wrong version.',
    when: 'Yanlış URL path veya silinmiş endpoint',
    action: 'API dokümantasyonundan doğru URL\'yi bul',
  },
  {
    code: 405,
    name: 'Method Not Allowed',
    emoji: '🔄',
    category: 'client',
    junior: 'Bu endpoint bu metodu (GET/POST vb.) kabul etmiyor.',
    senior: 'Route exists but verb not supported. Check Allow response header.',
    when: 'GET yerine POST gerekiyor (veya tersi)',
    action: 'HTTP metodunu değiştir',
  },
  {
    code: 418,
    name: "I'm a teapot",
    emoji: '☕',
    category: 'client',
    junior: 'Eğlence kodu! RFC 2324 — kahve demleme isteği çaydanlığa gönderilmiş 😄',
    senior: 'RFC 2324 Hyper Text Coffee Pot Control Protocol. Easter egg status code.',
    when: 'Test/easter egg — httpbin.org/status/418 dene',
    action: 'Gülümse ve öğrenmeye devam et',
  },
  {
    code: 429,
    name: 'Too Many Requests',
    emoji: '🐢',
    category: 'client',
    junior: 'Çok hızlı istek attın! Biraz bekle.',
    senior: 'Rate limit exceeded. Respect Retry-After header. Implement backoff.',
    when: 'Rate limit aşıldı',
    action: 'Retry-After kadar bekle',
  },
  {
    code: 500,
    name: 'Internal Server Error',
    emoji: '💥',
    category: 'server',
    junior: 'Sunucu patladı — bu senin hatan değil. Backend ekibine bildir.',
    senior: 'Unhandled server exception. Check server logs and stack traces.',
    when: 'Backend kod hatası, DB sorunu',
    action: 'Backend loglarını kontrol et',
  },
  {
    code: 502,
    name: 'Bad Gateway',
    emoji: '🌉',
    category: 'server',
    junior: 'Aracı sunucu (gateway) hedefe ulaşamadı.',
    senior: 'Upstream server unreachable. nginx/ALB → app server connection failed.',
    when: 'Gateway → backend bağlantısı koptu',
    action: 'Backend servisinin ayakta olduğunu kontrol et',
  },
  {
    code: 503,
    name: 'Service Unavailable',
    emoji: '🔧',
    category: 'server',
    junior: 'Sunucu bakımda veya aşırı yüklü. Sonra tekrar dene.',
    senior: 'Temporary overload or maintenance. Circuit breaker may be active.',
    when: 'Bakım, scaling, overload',
    action: 'Bekle ve retry et',
  },
];

export function getStatusInfo(code: number): StatusCodeInfo | undefined {
  return STATUS_CODES.find((s) => s.code === code);
}
