# Mimari

NovaDesk tek deploy edilen ASP.NET Core Web API ve ayrı statik React istemcisinden oluşan modular monolith'tir. Identity, Tenancy ve Tickets modülleri kendi modellerini, DTO'larını ve endpoint'lerini taşır. Ortak EF DbContext, migration, hata yönetimi, current-user çözümleme ve seed Infrastructure altındadır. Bu ölçekte ek repository/unit-of-work katmanı yoktur; DbContext bu sorumluluğu taşır.

Nginx statik uygulamayı sunar ve `/api` isteklerini backend'e aktarır. Geliştirme Vite sunucusu aynı proxy düzenini kullanır. React Router ekranları, TanStack Query sunucu durumunu yönetir. Tasarım sade CSS ve lucide ikonlarıyla oluşturulur; harici font/asset servisi gerekmez.

## Tenant güvenlik sınırı

Firma claim'i imzası ve oturumu doğrulanmış JWT'den alınır. Her korumalı istekte DB üzerinden session, aktif kullanıcı, tenant üyeliği, security stamp ve firma aktifliği yeniden denetlenir. Session iptali ve kullanıcı değişiklikleri token süresi dolmadan etkili olur.

DbContext global query filter'ları Tenant, ApplicationUser, Ticket, Category, Comment, History, Settings ve Session okumalarını sınırlar. SaveChangesAsync tenant-scoped yazmalarda current tenant ve TenantId değişmezliğini denetler. Ticket/category/creator/assignee, comment/author ve history/actor ilişkileri composite foreign key ile aynı firmayı zorunlu kılar. Global Identity rol sözlüğü paylaşılır; kullanıcı listeleri tenant kapsamlı kullanıcı tablosuyla birleştirilir.

Rol politikaları yönetim/atama yetkilerini sınırlar. TicketAccessHandler ayrıca kaynak üzerinde tenant ve Customer sahipliğini denetler. Başka firmaya veya başka Customer'a ait talepte 404 dönülür. Liste ve dashboard Customer için sahiplikle filtrelenir. Frontend yalnızca görünürlük sağlar; karar mercii backend'dir.

Auth login ve refresh lookup ile Development seed, tenant henüz bilinmediğinden filtreyi kontrollü aşar. Sonrasında internal request scope belirlenir. İstemcinin gönderdiği TenantId/CreatedByUserId alanları yazma DTO'larının parçası değildir. Tenant oluşturma bu sürümde provisioning seed'ine aittir.

## Oturumlar

Access token 10 dakika geçerlidir ve yalnızca frontend belleğinde tutulur. Refresh token rastgele 48 byte'tan üretilir; DB'de SHA-256 hash'i saklanır. Tarayıcıda HttpOnly, SameSite=Strict ve `/api/auth` kapsamlı cookie kullanılır; Production'da Secure zorunludur. Refresh rotation ve concurrency token eski refresh'in tekrar kullanımını önler. Session mutlak ömrü 7 gündür. Logout DB session'ını iptal eder. Parola/rol/aktiflik güncellemesi security stamp değiştirerek mevcut oturumları geçersiz kılar.

Auth POST isteklerinde gönderilen Origin allowlist ile doğrulanır; API istemcilerinde Origin olmaması desteklenir. Identity parola hash'lemesi, parola politikası ve beş hatalı giriş sonrası lockout kullanılır. Auth rate limit uygulama instance'ı/IP başınadır. Reverse proxy arkasında forwarded-header/IP güveni production topolojisine göre ayrıca yapılandırılmalıdır.

## Tutarlılık ve operasyon

Ticket GUID Version alanı optimistic concurrency token'dır. Düzenleme/atama/durum isteklerinde istemci son version'ı gönderir; eski version 409 üretir. Talep ve geçmiş tek SaveChanges transaction'ında yazılır. User role güncellemeleri transaction ve tenant row lock ile son aktif admin kuralını korur.

Merkezi exception handler beklenen hataları ProblemDetails'e çevirir; beklenmeyen hatayı traceId ile loglar ve istemciye iç ayrıntı vermez. JSON console loglarında token/parola/body yazılmaz. Liveness süreç yanıtını, readiness veritabanı erişimini kontrol eder. Compose bağımlılıkları healthcheck ile sıralar. Üretim secret yönetimi, yedekleme ve TLS bu yerel teslimin operasyonel kapsamı dışındadır.


## ND-017 — Session revocation yazma stratejisi

AuthSession veri modeli korunur. Rotation'dan bağımsız logout kanıtı mevcut JWT imzalama altyapısıyla, ayrı audience/type/purpose kullanılarak üretilir. Data Protection seçilmedi: yeni kalıcı key ring ve dağıtım ayarı gerektirmeden mevcut secret yaşam döngüsünü kullanır. Bu seçim key rotation ve çoklu instance secret paylaşımı gereksinimlerini ortadan kaldırmaz.

Refresh atomik koşullu UPDATE ile `Id/UserId/TenantId`, beklenen `RefreshHash/Version`, `!Revoked` ve `ExpiresAt > now` koşullarını uygular; yeni hash ve Version birlikte yazılır. Kullanıcı, tenant ve stamp kontrolleri mevcut okuma aşamasında korunur. Sıfır etkilenen satır 401 üretir; başarılı yazma doğrulanmadan token response veya cookie oluşturulmaz.

Logout doğrulanmış session kimliği üzerinden `!Revoked` koşuluyla Revoked ve Version'ı birlikte günceller. Beklenen eski Version'a bağlanmaz: refresh kazansa da logout iptal eder; tekrar/eşzamanlı logout no-op olur ve 409 üretmez. Logout önce kazanırsa refresh'in aktiflik/Version koşulu başarısız olur. Row-level locking açık transaction gerektirdiği; eski hash'e bağlı optimistic retry ise kimlik sorununu tek başına çözmediği için küçük kapsamlı conditional UPDATE tercih edildi.

ExecuteUpdate, Change Tracker ve SaveChanges tenant write guard'ını kullanmaz. Auth lookup tenant henüz cookie'den çözüldüğü için IgnoreQueryFilters kontrollü kullanılır; tüm yazmalarda doğrulanmış SessionId/UserId/TenantId açıkça yer alır. Kimlikler request body'den alınmaz. Diğer cihaz session'larına toplu UPDATE yapılmaz. Model veya migration değişikliği yoktur.

Eşzamanlı kullanıcı/tenant/stamp değişiklikleriyle tüm auth akışını tek serializable transaction yapma hedeflenmedi. Her korumalı API isteği mevcut DB session, stamp ve aktiflik kontrollerini sürdürür. Commit sonrası yanıt/ağ hatası ve farklı sekmelerde cookie response sırası DB atomic update ile çözülemez.

## ND-017 — Frontend auth geçiş koordinasyonu

`api.ts` mevcut auth store ve generation mekanizmasını kullanır. `loginSession` ve `logoutSession`, `idle`, `login`, `logout`, `blocked` durumlarını tek operation kaydı üzerinden yönetir. Operation nesnesinin referansı sahiplik kimliğidir; başlangıç generation/tenant/user/role kapsamı ayrıca doğrulanır. Ham `api` üzerinden login/logout/refresh geçişi başlatılamaz; refresh mevcut merkezi fonksiyon üzerinden yürür.

Login/logout başlangıcında generation ilerler. Böylece ND-015 istekleri, ND-016 mutation callback'leri ve Watchlist guard'ları önceki kapsamı geçersiz sayar. Normal refresh generation değiştirmez. `subscribeSessionCache` generation değişimlerinde uygulamanın QueryClient'ını temizler; token yenilemesinde cache korunur. Layout ve Login generation ile remount edilir. UI'da bekleyen logout'un ardından bağımsız `auth.set(null)`, cache temizleme veya navigation callback'i çalışmaz; route yönlendirmesi güncel auth state üzerinden yapılır. Bu, R4 kapsamındaki eski logout callback'inin yeni oturumu/cache'i bozması riskini mevcut JavaScript bağlamında giderir.

Devam eden refresh varsa geçiş önce onun Promise'inin tamamlanmasını bekler. Eski generation nedeniyle refresh sonucu state'e yayımlanamaz. Yeni login, refresh ve korumalı API çağrıları geçiş boyunca reddedilir; aynı kapsamın eşzamanlı logout çağrıları tek Promise'i paylaşır. Operation cleanup yalnızca kendisine ait kaydı temizler; daha yeni operation'a dokunmaz. Login payload'u başlangıçta kopyalanır.

30 saniyelik eşik **uyarıdır**, transport iptali değildir. İstek/önceki refresh tamamlanmamışsa kilit bırakılmaz; paralel cookie isteği başlatılmaz. Geç gelen, aynı operation'a ait 204 kabul edilir. Network/TimeoutError veya başarısız logout sonucunda `blocked` durumuna geçilir; korumalı işlemler ve login kapalı kalır. Kullanıcı transport tamamlandıktan sonra logout'u yeniden deneyebilir. 401/403 kalıcıysa yönetici desteği gerekir; arayüz iptali doğrulamadan login'e geçiş sağlamaz. Hiç tamamlanmayan transport için otomatik kilit açma yoktur.

Bu koordinasyon HttpOnly cookie okumaz/değiştirmez. `credentials: include` korunur. Mock fetch testleri cookie ordering kanıtı değildir. Başarılı backend revocation, session'ın kullanılmasını engeller; istemci scope kontrolü tamamlanmış sunucu işlemini geri almaz. Sayfa yenileme, başka sekme ve tarayıcı Set-Cookie sıralaması bu JavaScript kilidiyle garanti edilmez (ND-018). Genel refresh ağ hatası politikası ND-019 kapsamında kalır.
