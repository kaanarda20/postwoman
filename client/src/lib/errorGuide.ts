export type ErrorCategory =
  | 'cors'
  | 'network'
  | 'dns'
  | 'ssl'
  | 'timeout'
  | 'proxy_down'
  | 'connection_refused'
  | 'auth_401'
  | 'forbidden_403'
  | 'not_found_404'
  | 'rate_limit_429'
  | 'server_5xx'
  | 'client_4xx'
  | 'invalid_url'
  | 'json_parse'
  | 'method_not_allowed'
  | 'unknown';

export type GuideLevel = 'junior' | 'senior';

export interface ErrorGuide {
  category: ErrorCategory;
  title: string;
  color: string;
  junior: {
    emoji: string;
    summary: string;
    whatHappened: string;
    why: string;
    analogy: string;
    fixSteps: string[];
    tip: string;
  };
  senior: {
    summary: string;
    rootCause: string;
    mechanism: string;
    diagnostics: string[];
    fixes: string[];
    references: string[];
    exampleHeaders?: Record<string, string>;
  };
}

export const ERROR_GUIDES: Record<ErrorCategory, ErrorGuide> = {
  cors: {
    category: 'cors',
    title: 'CORS Hatası',
    color: 'text-red-400',
    junior: {
      emoji: '🚧',
      summary: 'Tarayıcı, güvenlik nedeniyle isteği engelledi.',
      whatHappened:
        'Web siteniz (veya Postwoman) bir API\'ye istek attı ama API sunucusu "bu kaynaktan gelen isteklere izin vermiyorum" dedi. Tarayıcı bu cevabı görünce isteği durdurdu.',
      why:
        'Tarayıcılar, bir sitenin başka bir sitedeki veriye izinsiz erişmesini engeller. Bu "Same-Origin Policy" denen güvenlik kuralıdır. API sunucusu doğru CORS header\'larını göndermezse istek başarısız olur.',
      analogy:
        'Apartman güvenliğine benziyor: Sen 3. katttan (frontend) 7. kata (API) gitmek istiyorsun ama güvenlik "senin için izin yok" diyor. API\'nin güvenliğe "bu kişi girebilir" demesi lazım.',
      fixSteps: [
        'Postwoman zaten proxy kullanıyor — CORS\'u bypass eder. Bu hatayı görüyorsan proxy sunucusu çalışmıyor olabilir.',
        'Terminalde `npm run dev` ile hem client hem server\'ı başlat.',
        'Kendi API\'ni geliştiriyorsan sunucuya şu header\'ı ekle: Access-Control-Allow-Origin',
        'Backend geliştiriciysen: cors middleware kullan (Express\'te `cors()` paketi).',
        'Production\'da izin verilen origin\'leri whitelist\'le, `*` kullanma.',
      ],
      tip: 'Postman ve Postwoman gibi araçlar proxy ile çalışır; tarayıcı kuralını atlar. Saf fetch() ile doğrudan tarayıcıdan istek atarsan CORS hatası alırsın.',
    },
    senior: {
      summary: 'Cross-Origin Resource Sharing policy violation — preflight or simple request blocked.',
      rootCause:
        'The browser enforced the Same-Origin Policy. The target server did not include the required Access-Control-* headers for the requesting origin, or the preflight OPTIONS response failed.',
      mechanism:
        'For non-simple requests (custom headers, PUT/PATCH/DELETE, Content-Type: application/json), the browser sends a preflight OPTIONS request. The server must respond with Access-Control-Allow-Origin, Access-Control-Allow-Methods, and Access-Control-Allow-Headers matching the actual request.',
      diagnostics: [
        'Check Network tab → failed request → look for OPTIONS preflight before the actual request',
        'Verify Access-Control-Allow-Origin includes your origin (not * with credentials)',
        'Confirm Access-Control-Allow-Headers includes custom headers you send',
        'Check if server returns 4xx/5xx on OPTIONS request',
        'Postwoman proxy at localhost:3001 should bypass browser CORS entirely',
      ],
      fixes: [
        'Express: app.use(cors({ origin: "http://localhost:5173", credentials: true }))',
        'Nginx: add_header Access-Control-Allow-Origin $http_origin always;',
        'For APIs you don\'t control: use a server-side proxy (like Postwoman\'s /api/proxy)',
        'Never disable CORS in browser — fix the server instead',
      ],
      references: [
        'MDN: Cross-Origin Resource Sharing (CORS)',
        'Fetch Living Standard — CORS protocol',
        'OWASP: CORS misconfiguration',
      ],
      exampleHeaders: {
        'Access-Control-Allow-Origin': 'http://localhost:5173',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400',
      },
    },
  },

  network: {
    category: 'network',
    title: 'Ağ / Fetch Hatası',
    color: 'text-orange-400',
    junior: {
      emoji: '📡',
      summary: 'İstek sunucuya hiç ulaşamadı.',
      whatHappened:
        'fetch() çağrısı yapıldı ama cevap gelmedi. Sunucu kapalı, internet yok veya adres yanlış olabilir.',
      why:
        'Tarayıcı veya proxy sunucusu hedef adrese bağlanamadı. Bu HTTP status kodu değil — bağlantı seviyesinde bir sorun.',
      analogy:
        'Telefon çevirdin ama hat hiç açılmadı. Karşı tarafın telefonu kapalı ya da numara yanlış.',
      fixSteps: [
        'URL\'yi kontrol et — https:// ile başlıyor mu, yazım hatası var mı?',
        'İnternet bağlantını kontrol et.',
        'Postwoman proxy sunucusunun çalıştığından emin ol: `npm run dev`',
        'Hedef API\'nin ayakta olduğunu tarayıcıda veya curl ile test et.',
        'VPN/firewall isteği engelliyor olabilir — geçici olarak kapatıp dene.',
      ],
      tip: '"Failed to fetch" mesajı genelde ağ katmanı hatasıdır, API\'nin döndürdüğü bir hata mesajı değil.',
    },
    senior: {
      summary: 'TypeError: Failed to fetch — transport-layer failure before HTTP response.',
      rootCause:
        'The Fetch API rejected at the network layer. No Response object was created. Common causes: DNS failure, TCP connection refused, TLS handshake failure, proxy unreachable, or browser extension blocking.',
      mechanism:
        'fetch() returns a rejected Promise when the user agent cannot complete the request. Unlike 4xx/5xx, no HTTP semantics apply — the request may never have reached the application layer.',
      diagnostics: [
        'Distinguish client→proxy failure vs proxy→target failure (check proxy logs)',
        'curl -v <url> from terminal to isolate browser vs network',
        'Check /api/health on proxy: GET http://localhost:3001/api/health',
        'Inspect browser DevTools → Network → (failed) → General section for error code',
        'Verify no ad-blocker or CORS extension intercepting localhost requests',
      ],
      fixes: [
        'Ensure proxy server is running on PORT 3001',
        'Add retry with exponential backoff for transient failures',
        'Implement health check before sending user requests',
        'Surface distinct error codes: PROXY_UNREACHABLE vs TARGET_UNREACHABLE',
      ],
      references: [
        'MDN: Fetch API — Exceptions',
        'WHATWG Fetch — Network errors',
      ],
    },
  },

  proxy_down: {
    category: 'proxy_down',
    title: 'Proxy Sunucusu Kapalı',
    color: 'text-red-400',
    junior: {
      emoji: '🔌',
      summary: 'Postwoman\'ın arka plan sunucusu çalışmıyor.',
      whatHappened:
        'Uygulama isteği göndermek için localhost:3001\'deki proxy\'ye bağlanmaya çalıştı ama sunucu yanıt vermedi.',
      why:
        'Postwoman, CORS sorunlarını çözmek için bir Express proxy kullanır. Sadece frontend (5173) çalışıp backend (3001) çalışmıyorsa istekler başarısız olur.',
      analogy:
        'Çevirmeni çağırdın ama çevirmen işe gelmemiş. Sen yabancıyla konuşamıyorsun çünkü aracı yok.',
      fixSteps: [
        'Proje klasöründe `npm run dev` komutunu çalıştır (hem client hem server başlar).',
        'Veya ayrı ayrı: `cd server && npm start`',
        'http://localhost:3001/api/health adresini tarayıcıda aç — {"status":"ok"} görmelisin.',
        'Port 3001 başka uygulama tarafından kullanılıyor olabilir.',
      ],
      tip: 'Terminalde "Postwoman proxy server running on http://localhost:3001" yazısını görmelisin.',
    },
    senior: {
      summary: 'Client failed to reach /api/proxy — Express server on :3001 not accepting connections.',
      rootCause:
        'ECONNREFUSED on localhost:3001. The Vite dev server proxies /api/* to :3001 but the target process is not listening.',
      mechanism:
        'vite.config.ts proxy forwards /api → http://localhost:3001. fetch("/api/proxy") fails at TCP level if server/index.js is not running.',
      diagnostics: [
        'lsof -i :3001 — check if process is bound',
        'curl http://localhost:3001/api/health',
        'Check concurrently output: both client and server processes started',
        'Verify no EADDRINUSE from previous crashed process',
      ],
      fixes: [
        'npm run dev (runs concurrently dev:client + dev:server)',
        'Kill stale process: kill $(lsof -t -i:3001)',
        'Set PORT env var if 3001 is occupied',
      ],
      references: ['Vite server.proxy documentation'],
    },
  },

  connection_refused: {
    category: 'connection_refused',
    title: 'Bağlantı Reddedildi',
    color: 'text-red-400',
    junior: {
      emoji: '⛔',
      summary: 'Hedef sunucu bağlantıyı reddetti.',
      whatHappened:
        'Proxy hedef adrese ulaştı ama o adreste dinleyen bir sunucu yok veya port kapalı.',
      why:
        'API sunucusu çalışmıyor, yanlış port kullanıyorsun veya firewall engelliyor.',
      analogy:
        'Doğru adrese gittin ama dükkan kapalı — içeride kimse yok.',
      fixSteps: [
        'API sunucusunun çalıştığından emin ol.',
        'Port numarasını kontrol et (ör. :3000, :8080).',
        'localhost kullanıyorsan sunucuyu o makinede başlat.',
        'Docker kullanıyorsan container\'ın ayakta olduğunu kontrol et.',
      ],
      tip: 'curl ile aynı URL\'yi terminalden dene — aynı hatayı alırsan sorun Postwoman\'da değil, hedef sunucuda.',
    },
    senior: {
      summary: 'ECONNREFUSED — TCP SYN-ACK never received from target host:port.',
      rootCause: 'No process listening on the destination port, or host firewall dropping packets.',
      mechanism: 'Node fetch() on proxy receives ECONNREFUSED, surfaced as 502 with error message.',
      diagnostics: [
        'nc -zv host port — test TCP connectivity',
        'ss -tlnp | grep PORT — verify listener on server',
        'Check Docker port mapping: -p 3000:3000',
        'Verify URL hostname resolves to correct interface',
      ],
      fixes: [
        'Start the target service',
        'Fix port in URL or docker-compose ports mapping',
        'Check iptables/ufw rules on server',
      ],
      references: ['Linux ECONNREFUSED errno 111'],
    },
  },

  dns: {
    category: 'dns',
    title: 'DNS / Domain Hatası',
    color: 'text-amber-400',
    junior: {
      emoji: '🔍',
      summary: 'Domain adı IP adresine çevrilemedi.',
      whatHappened: 'Yazdığın URL\'deki domain bulunamadı. Yazım hatası veya domain mevcut değil.',
      why: 'DNS sunucusu bu domain için kayıt bulamadı (ENOTFOUND).',
      analogy: 'Telefon rehberinde olmayan bir ismi aramaya çalıştın.',
      fixSteps: [
        'URL\'deki domain adını dikkatlice kontrol et.',
        'Tarayıcıda domain\'i açmayı dene.',
        'localhost yerine 127.0.0.1 kullanmayı dene.',
        'VPN kapalıyken tekrar dene.',
      ],
      tip: 'api.exmaple.com yerine api.example.com — küçük yazım hataları DNS hatasına yol açar.',
    },
    senior: {
      summary: 'ENOTFOUND / EAI_AGAIN — DNS resolution failure for hostname.',
      rootCause: 'getaddrinfo() failed. NXDOMAIN, typo, or DNS server unreachable.',
      mechanism: 'Before TCP, hostname must resolve. Node dns.lookup fails → fetch rejects.',
      diagnostics: ['nslookup domain', 'dig domain', 'ping domain', 'Check /etc/hosts overrides'],
      fixes: ['Fix hostname typo', 'Use IP directly for debugging', 'Check corporate DNS/VPN split tunnel'],
      references: ['Node.js dns module', 'RFC 1035'],
    },
  },

  ssl: {
    category: 'ssl',
    title: 'SSL / Sertifika Hatası',
    color: 'text-red-400',
    junior: {
      emoji: '🔒',
      summary: 'Güvenli bağlantı kurulamadı.',
      whatHappened: 'HTTPS bağlantısı kurulurken sertifika doğrulaması başarısız oldu.',
      why: 'Sertifika süresi dolmuş, self-signed veya domain uyuşmuyor.',
      analogy: 'Kimlik kartı geçersiz — güvenlik seni içeri almıyor.',
      fixSteps: [
        'http:// yerine https:// kullandığından emin ol (veya tam tersi).',
        'Local development\'ta self-signed cert kullanıyorsan normal.',
        'Sertifika süresini kontrol et.',
        'Production API\'de bu hata ciddi — backend ekibine bildir.',
      ],
      tip: 'localhost\'ta HTTPS genelde sertifika hatası verir — HTTP kullan.',
    },
    senior: {
      summary: 'UNABLE_TO_VERIFY_LEAF_SIGNATURE / CERT_HAS_EXPIRED / SELF_SIGNED_CERT_IN_CHAIN',
      rootCause: 'TLS handshake failed during certificate chain validation.',
      mechanism: 'Node TLS module rejects cert not signed by trusted CA, hostname mismatch, or expired notAfter.',
      diagnostics: [
        'openssl s_client -connect host:443 -servername host',
        'Check cert expiry: echo | openssl s_client -connect host:443 2>/dev/null | openssl x509 -noout -dates',
        'NODE_TLS_REJECT_UNAUTHORIZED=0 only for local debug — never production',
      ],
      fixes: [
        'Renew certificate via Let\'s Encrypt / CA',
        'Add intermediate certs to server chain',
        'Use proper SAN for subdomain coverage',
      ],
      references: ['RFC 5280 — X.509', 'Node.js tls.connect options'],
    },
  },

  timeout: {
    category: 'timeout',
    title: 'Zaman Aşımı (Timeout)',
    color: 'text-amber-400',
    junior: {
      emoji: '⏱️',
      summary: 'Sunucu çok geç cevap verdi.',
      whatHappened: 'Belirlenen süre içinde yanıt gelmedi, istek iptal edildi.',
      why: 'Sunucu yavaş, aşırı yüklü veya istek çok büyük.',
      analogy: 'Restoranda sipariş verdin ama yemek 1 saatte gelmedi — beklemekten vazgeçtin.',
      fixSteps: [
        'İsteği tekrar dene — geçici yavaşlık olabilir.',
        'Daha küçük bir endpoint dene (sağlık kontrolü gibi).',
        'Sunucu loglarını kontrol et.',
        'Pagination veya filtre ekleyerek response boyutunu küçült.',
      ],
      tip: 'Büyük dosya indirme/upload isteklerinde timeout normaldir.',
    },
    senior: {
      summary: 'ETIMEDOUT / AbortError — request exceeded configured timeout threshold.',
      rootCause: 'Server processing exceeded client/proxy timeout, or network congestion.',
      mechanism: 'TCP connection or response body read timed out. No partial response guaranteed.',
      diagnostics: [
        'Measure server-side p99 latency',
        'Check if DB queries are slow on this endpoint',
        'Use curl -w "%{time_total}" for baseline timing',
      ],
      fixes: [
        'Increase timeout in fetch: AbortSignal.timeout(ms)',
        'Optimize backend query performance',
        'Add caching for expensive endpoints',
        'Implement async job pattern for long operations',
      ],
      references: ['Fetch AbortController', 'Node http.Agent timeout'],
    },
  },

  auth_401: {
    category: 'auth_401',
    title: '401 Unauthorized',
    color: 'text-orange-400',
    junior: {
      emoji: '🔑',
      summary: 'Kimlik doğrulama başarısız — giriş yapman lazım.',
      whatHappened: 'API "seni tanımıyorum" dedi. Token yok, yanlış veya süresi dolmuş.',
      why: 'Authorization header eksik, Bearer token geçersiz veya session expired.',
      analogy: 'Kulübe girmeye çalıştın ama kapıdaki görevli kimliğini kabul etmedi.',
      fixSteps: [
        'Auth sekmesinden Bearer Token ekle.',
        'Token\'ın süresi dolmuş olabilir — yeniden login ol.',
        'Header\'da "Authorization: Bearer <token>" olduğunu kontrol et.',
        'API Key gerekiyorsa doğru key\'i Environment\'a ekle.',
      ],
      tip: '401 = kimlik sorunu. 403 = kimliğin var ama yetkin yok — farklı hatalar!',
    },
    senior: {
      summary: 'HTTP 401 — WWW-Authenticate challenge failed or credentials rejected.',
      rootCause: 'Missing/invalid Authorization header, expired JWT, revoked API key, or wrong auth scheme.',
      mechanism: 'Server returned 401 with optional WWW-Authenticate header per RFC 7235.',
      diagnostics: [
        'Decode JWT at jwt.io — check exp, iss, aud claims',
        'Verify Authorization: Bearer <token> format (not Bearer<token>)',
        'Check clock skew between client and auth server',
        'Confirm token scope includes requested resource',
      ],
      fixes: [
        'Refresh token via OAuth2 refresh_token grant',
        'Re-authenticate and update environment variable',
        'Verify auth middleware order in backend (before route handlers)',
      ],
      references: ['RFC 7235 — HTTP Authentication', 'RFC 6750 — Bearer Token'],
      exampleHeaders: {
        Authorization: 'Bearer eyJhbGciOiJIUzI1NiIs...',
        'WWW-Authenticate': 'Bearer realm="api", error="invalid_token"',
      },
    },
  },

  forbidden_403: {
    category: 'forbidden_403',
    title: '403 Forbidden',
    color: 'text-orange-400',
    junior: {
      emoji: '🚫',
      summary: 'Giriş yaptın ama bu işlemi yapmaya yetkin yok.',
      whatHappened: 'API seni tanıdı ama bu kaynağa erişim iznin yok.',
      why: 'Rolün yeterli değil, IP engellenmiş veya kaynak başkasına ait.',
      analogy: 'Şirket binasına girdin ama CEO odasına girmene izin verilmedi.',
      fixSteps: [
        'Doğru kullanıcı hesabıyla giriş yaptığından emin ol.',
        'Admin yetkisi gerekiyorsa admin token kullan.',
        'API dokümantasyonunda bu endpoint için gerekli rolü kontrol et.',
        'Backend ekibinden yetki iste.',
      ],
      tip: '401 → kimlik yok. 403 → kimlik var, yetki yok.',
    },
    senior: {
      summary: 'HTTP 403 — Authenticated but authorization check failed (RBAC/ABAC).',
      rootCause: 'Valid credentials but insufficient scope/role, resource ownership mismatch, or WAF block.',
      mechanism: 'AuthN succeeded, AuthZ policy denied. May include insufficient_scope in OAuth error body.',
      diagnostics: [
        'Compare JWT roles/scopes against endpoint @PreAuthorize requirements',
        'Check if resource belongs to different tenant (multi-tenancy isolation)',
        'Review API gateway policy rules and IP allowlists',
      ],
      fixes: [
        'Request elevated role from admin',
        'Use service account with correct scope',
        'Fix RBAC policy mapping in identity provider',
      ],
      references: ['RFC 7231 — 403 Forbidden', 'OAuth 2.0 insufficient_scope'],
    },
  },

  not_found_404: {
    category: 'not_found_404',
    title: '404 Not Found',
    color: 'text-amber-400',
    junior: {
      emoji: '🔎',
      summary: 'Bu adres bulunamadı.',
      whatHappened: 'API\'de böyle bir endpoint yok veya URL yanlış yazılmış.',
      why: 'Path hatalı, endpoint kaldırılmış veya versiyon değişmiş (/v1 → /v2).',
      analogy: 'Doğru binaya gittin ama 15. kat yok — sadece 10 kat var.',
      fixSteps: [
        'URL path\'ini kontrol et — /api/users vs /api/user',
        'API dokümantasyonundan doğru endpoint\'i bul.',
        'HTTP metodunu kontrol et — GET yerine POST gerekebilir.',
        'Trailing slash farkı: /users vs /users/',
      ],
      tip: '404 body\'sinde bazen "hint" mesajı olur — response body\'yi oku.',
    },
    senior: {
      summary: 'HTTP 404 — No matching route handler for method + path combination.',
      rootCause: 'Typo in path, deprecated endpoint, wrong API version prefix, or trailing slash mismatch.',
      mechanism: 'Router returned 404 before reaching business logic. May be API gateway or app-level.',
      diagnostics: [
        'Compare against OpenAPI spec paths',
        'Check router registration order (catch-all 404 vs specific routes)',
        'Verify HTTP method matches route definition',
        'Test with curl -v to see redirect chains (301 → wrong path)',
      ],
      fixes: [
        'Fix URL path per API documentation',
        'Add API version prefix: /v2/...',
        'Configure server to handle trailing slashes consistently',
      ],
      references: ['RFC 7231 — 404 Not Found'],
    },
  },

  rate_limit_429: {
    category: 'rate_limit_429',
    title: '429 Too Many Requests',
    color: 'text-amber-400',
    junior: {
      emoji: '🐢',
      summary: 'Çok fazla istek attın — yavaşla!',
      whatHappened: 'API rate limit\'ine takıldın. Belirli sürede çok istek gönderdin.',
      why: 'API seni korumak ve adil kullanım için istek sayısını sınırlıyor.',
      analogy: 'Oyun parkında günde max 10 bilet — sen 11. kez girmeye çalıştın.',
      fixSteps: [
        'Birkaç saniye/dakika bekle ve tekrar dene.',
        'Response header\'larında Retry-After değerine bak.',
        'Döngüde istek atıyorsan araya delay ekle.',
        'Daha yüksek limit için API key tier\'ını yükselt.',
      ],
      tip: 'X-RateLimit-Remaining header\'ı kalan istek hakkını gösterir.',
    },
    senior: {
      summary: 'HTTP 429 — Rate limiter triggered (token bucket / sliding window).',
      rootCause: 'Exceeded requests-per-second/minute quota for API key or IP.',
      mechanism: 'Gateway or middleware returns 429 with Retry-After and X-RateLimit-* headers.',
      diagnostics: [
        'Read X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset headers',
        'Check Retry-After seconds value',
        'Identify burst vs sustained rate violation',
      ],
      fixes: [
        'Implement exponential backoff respecting Retry-After',
        'Use request queuing / throttling on client side',
        'Upgrade API plan or request quota increase',
        'Cache responses to reduce duplicate calls',
      ],
      references: ['RFC 6585 — 429 Too Many Requests', 'IETF RateLimit headers draft'],
      exampleHeaders: {
        'Retry-After': '60',
        'X-RateLimit-Limit': '100',
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': '1700000000',
      },
    },
  },

  server_5xx: {
    category: 'server_5xx',
    title: '5xx Sunucu Hatası',
    color: 'text-red-400',
    junior: {
      emoji: '💥',
      summary: 'Sunucu tarafında bir şeyler patladı.',
      whatHappened: 'İstek sunucuya ulaştı ama sunucu işlerken hata verdi.',
      why: 'Kod hatası, veritabanı sorunu veya sunucu aşırı yüklü.',
      analogy: 'Siparişi aldılar ama mutfakta yangın çıktı — yemeği getiremediler.',
      fixSteps: [
        'Bu senin hatan değil — backend sorunu.',
        'Response body\'de hata detayı olabilir — oku.',
        'Birkaç dakika sonra tekrar dene.',
        'Backend loglarını kontrol et veya ekibe bildir.',
      ],
      tip: '500 = genel hata, 502 = gateway sorunu, 503 = sunucu meşgul.',
    },
    senior: {
      summary: 'HTTP 5xx — Server/gateway failed to fulfill valid request.',
      rootCause: 'Unhandled exception, DB connection pool exhausted, OOM, upstream timeout (502), or maintenance (503).',
      mechanism: 'Error occurred after request reached server. Check specific code: 500 vs 502 vs 503 vs 504.',
      diagnostics: [
        '500: check application error logs and stack traces',
        '502: upstream service down (nginx → app server)',
        '503: Service Unavailable — scaling/circuit breaker active',
        '504: Gateway Timeout — upstream exceeded proxy read timeout',
        'Correlate with server metrics: CPU, memory, DB connections',
      ],
      fixes: [
        'Fix application bug causing unhandled exception',
        'Scale horizontally if load-related',
        'Add health checks and circuit breakers',
        'Increase gateway timeout for slow endpoints',
      ],
      references: ['RFC 7231 — 5xx Server Error', 'SRE Book — Monitoring distributed systems'],
    },
  },

  client_4xx: {
    category: 'client_4xx',
    title: '4xx İstemci Hatası',
    color: 'text-orange-400',
    junior: {
      emoji: '⚠️',
      summary: 'İstek hatalı gönderildi.',
      whatHappened: 'Sunucu isteği anladı ama içeriğinde sorun var.',
      why: 'Yanlış format, eksik alan veya geçersiz parametre.',
      analogy: 'Formu eksik doldurdun — "telefon numarası zorunlu" uyarısı aldın.',
      fixSteps: [
        'Response body\'yi oku — genelde neyin yanlış olduğunu yazar.',
        'JSON body formatını kontrol et.',
        'Zorunlu alanların hepsini gönderdiğinden emin ol.',
        'Content-Type header\'ının doğru olduğunu kontrol et.',
      ],
      tip: '400 Bad Request en yaygın — "gönderdiğin veri hatalı" demek.',
    },
    senior: {
      summary: 'HTTP 4xx — Client error, server will not re-process same request without modification.',
      rootCause: 'Validation failure, malformed payload, unsupported media type (415), or conflict (409).',
      mechanism: 'Framework validation layer rejected request before business logic. Body often contains field-level errors.',
      diagnostics: [
        'Parse error response JSON for field validation messages',
        'Validate Content-Type matches body format',
        'Check required headers: Accept, Content-Type',
        'Compare payload against JSON Schema / OpenAPI requestBody',
      ],
      fixes: [
        'Fix request payload per API schema',
        'Add missing required fields',
        'Use correct Content-Type for body type',
      ],
      references: ['RFC 7231 — 4xx Client Error'],
    },
  },

  invalid_url: {
    category: 'invalid_url',
    title: 'Geçersiz URL',
    color: 'text-amber-400',
    junior: {
      emoji: '🔗',
      summary: 'URL formatı hatalı.',
      whatHappened: 'Girdiğin adres geçerli bir URL değil.',
      why: 'http:// eksik, boşluk var veya özel karakterler encode edilmemiş.',
      analogy: 'Adresi yanlış yazdın — posta gitmedi.',
      fixSteps: [
        'URL https:// ile başlamalı.',
        'Boşluk olmamalı — %20 ile encode et.',
        'Environment variable {{baseUrl}} tanımlı mı kontrol et.',
      ],
      tip: 'Tam URL örneği: https://api.example.com/v1/users',
    },
    senior: {
      summary: 'TypeError or ERR_INVALID_URL — URL parser rejected input.',
      rootCause: 'Missing protocol, invalid characters, or unresolved template variables producing invalid URL.',
      mechanism: 'new URL(input) throws if not absolute URL with valid scheme.',
      diagnostics: [
        'Log resolved URL after env variable substitution',
        'Check for double slashes, unencoded query params',
        'Verify {{variables}} all resolved before request',
      ],
      fixes: ['Add https:// scheme', 'encodeURIComponent() for query values', 'Define missing env variables'],
      references: ['WHATWG URL Standard'],
    },
  },

  json_parse: {
    category: 'json_parse',
    title: 'JSON Parse Hatası',
    color: 'text-amber-400',
    junior: {
      emoji: '📝',
      summary: 'Gönderdiğin JSON geçersiz.',
      whatHappened: 'Body\'deki JSON formatı bozuk — virgül, tırnak veya parantez hatası.',
      why: 'JSON syntax kurallarına uymuyor.',
      analogy: 'Cümlede nokta yerine virgül koymuşsun — anlam bozuldu.',
      fixSteps: [
        'JSON\'u bir validator\'da kontrol et (jsonlint.com).',
        'Son elemandan sonra virgül olmamalı.',
        'Key\'ler çift tırnak içinde olmalı: "name" değil name.',
        'Body type\'ın JSON seçili olduğundan emin ol.',
      ],
      tip: 'Trailing comma hatası en yaygın: {"a": 1,} ← son virgül hatalı.',
    },
    senior: {
      summary: 'SyntaxError: Unexpected token in JSON at position N',
      rootCause: 'Invalid JSON in request body — trailing comma, single quotes, unquoted keys, or template var unresolved.',
      mechanism: 'JSON.parse() throws before request is sent, or server returns non-JSON with application/json content-type.',
      diagnostics: [
        'Validate with JSON.parse in console before sending',
        'Check for BOM characters at start of body',
        'Verify Content-Type: application/json matches actual body',
      ],
      fixes: ['Fix JSON syntax', 'Use JSON.stringify() programmatically', 'Handle non-JSON responses gracefully'],
      references: ['RFC 8259 — JSON'],
    },
  },

  method_not_allowed: {
    category: 'method_not_allowed',
    title: '405 Method Not Allowed',
    color: 'text-amber-400',
    junior: {
      emoji: '🔄',
      summary: 'Bu endpoint bu HTTP metodunu kabul etmiyor.',
      whatHappened: 'GET ile istek attın ama endpoint sadece POST kabul ediyor (veya tam tersi).',
      why: 'Yanlış HTTP metodu seçilmiş.',
      analogy: 'Tek yönlü yolda ters yöne girmeye çalıştın.',
      fixSteps: [
        'API dokümantasyonundan doğru metodu bul.',
        'POST gereken yere GET atma.',
        'Response\'daki Allow header\'ına bak — hangi metodlar kabul ediliyor.',
      ],
      tip: 'Create = POST, Read = GET, Update = PUT/PATCH, Delete = DELETE',
    },
    senior: {
      summary: 'HTTP 405 — Origin server supports method but target resource does not.',
      rootCause: 'Route exists for different verb. Check Allow response header.',
      mechanism: 'Router matched path but method handler not registered. OPTIONS may return Allow header.',
      diagnostics: ['Read Allow header in 405 response', 'Cross-reference OpenAPI operation method'],
      fixes: ['Switch to correct HTTP method', 'Add route handler on server if missing'],
      references: ['RFC 7231 — 405 Method Not Allowed'],
    },
  },

  unknown: {
    category: 'unknown',
    title: 'Bilinmeyen Hata',
    color: 'text-zinc-400',
    junior: {
      emoji: '❓',
      summary: 'Tanımlanamayan bir hata oluştu.',
      whatHappened: 'Bir şeyler ters gitti ama tam olarak ne olduğunu belirleyemedik.',
      why: 'Hata mesajı standart kategorilere uymuyor.',
      analogy: 'Araba arıza lambası yandı ama hangi parça bilmiyorsun.',
      fixSteps: [
        'Hata mesajını dikkatlice oku.',
        'İsteği curl ile terminalden dene.',
        'Proxy sunucusunun çalıştığını kontrol et.',
        'Farklı bir endpoint ile test et.',
      ],
      tip: 'Hata mesajını Google\'da arat — genelde çözüm bulunur.',
    },
    senior: {
      summary: 'Unclassified error — manual triage required.',
      rootCause: 'Error message did not match known patterns. Inspect raw error string.',
      mechanism: 'Fallback classification when heuristics fail.',
      diagnostics: [
        'Log full error object including stack trace',
        'Reproduce with curl -v',
        'Check both proxy logs and target server logs',
      ],
      fixes: ['Classify manually', 'Add new error pattern to classifier'],
      references: [],
    },
  },
};

export function classifyError(
  error?: string,
  status?: number,
  statusText?: string,
): ErrorCategory {
  const msg = (error || statusText || '').toLowerCase();

  if (msg.includes('failed to connect to proxy') || msg.includes('proxy server')) return 'proxy_down';
  if (msg.includes('cors') || msg.includes('cross-origin') || msg.includes('access-control')) return 'cors';
  if (msg.includes('enotfound') || msg.includes('getaddrinfo') || msg.includes('dns')) return 'dns';
  if (msg.includes('econnrefused') || msg.includes('connection refused')) return 'connection_refused';
  if (msg.includes('cert') || msg.includes('ssl') || msg.includes('tls') || msg.includes('unable to verify'))
    return 'ssl';
  if (msg.includes('timeout') || msg.includes('etimedout') || msg.includes('aborterror')) return 'timeout';
  if (msg.includes('invalid url') || msg.includes('failed to parse url')) return 'invalid_url';
  if (msg.includes('json') && (msg.includes('parse') || msg.includes('unexpected token'))) return 'json_parse';
  if (msg.includes('network') || msg.includes('failed to fetch') || msg.includes('networkerror'))
    return 'network';

  if (status) {
    if (status === 401) return 'auth_401';
    if (status === 403) return 'forbidden_403';
    if (status === 404) return 'not_found_404';
    if (status === 405) return 'method_not_allowed';
    if (status === 429) return 'rate_limit_429';
    if (status >= 500) return 'server_5xx';
    if (status >= 400) return 'client_4xx';
  }

  return 'unknown';
}

export function getErrorGuide(
  error?: string,
  status?: number,
  statusText?: string,
): ErrorGuide {
  const category = classifyError(error, status, statusText);
  return ERROR_GUIDES[category];
}
