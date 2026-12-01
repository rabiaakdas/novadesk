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
