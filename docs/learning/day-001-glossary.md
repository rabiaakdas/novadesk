# Day 001 — Teknik öğrenme sözlüğü

Tarih: 1 Aralık 2026. Bu sözlük, paylaşılan birinci iş günü öğrenme kapsamı, mevcut kaynak kodu ve repository belgelerinden hazırlanmıştır. Erişilemeyen konuşmaların tamamının incelendiği veya her terimin bağımsız bir değerlendirmede öğrenildiğinin kanıtlandığı iddia edilmez.

Tablolardaki **öğrenme kapsamında** ifadesi, kavramın açıklandığını ancak NovaDesk'te çalışan bir mekanizma olarak uygulanmadığını belirtir. Süreç hedefleri tamamlanmış görevlerle eş tutulmaz. [İş günü raporu](../workdays/day-001.md) ve [önceki teslim sonuçları](../verification.md) ayrı kanıtlardır.

## 1. Yazılım şirketi ve profesyonel çalışma süreçleri

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Onboarding | Ekibe, ürüne ve çalışma ortamına katılım süreci. | Day 001 şirket, ortam ve kod tabanı oryantasyonu. |
| Junior Full-Stack Developer | Backend ve frontend sorumluluklarına başlangıç düzeyinde katılan geliştirici. | Geliştiricinin simülasyondaki rolü. |
| Tech Lead | Teknik yönü ve ekip içi mühendislik kararlarını yönlendiren rol. | Emre adlı kurgusal mentor rolü. |
| Product Owner | Ürün ihtiyaçlarını ve öncelikleri yöneten rol. | Burak adlı simülasyon rolü. |
| Daily Stand-up | Durum, plan ve engellerin kısa paylaşımı. | Planlanan günlük ekip düzeninin parçası. |
| Backlog | Önceliklendirilmek üzere tutulan iş ve problem listesi. | ND-001 ve ND-002 açık maddeleri. |
| Requirement | Ürünün sağlaması beklenen ihtiyaç veya davranış. | Rol yetkileri ve talep yaşam döngüsü gibi gereksinimler. |
| Acceptance Criteria | Bir işin tamamlandığını belirleyen gözlenebilir koşullar. | Görev ve PR değerlendirme sürecinde kullanılır. |
| Bug Investigation | Hatanın koşullarını ve etkisini araştırma süreci. | Gelecek görevlerin çalışma yöntemi; açık maddeler henüz çözülmedi. |
| Debugging | Çalışma davranışını izleyerek hata nedenini bulma. | Bağımsız geliştirici performansı henüz değerlendirilmedi. |
| Code Review | Değişikliğin doğruluk, güvenlik ve bakım açısından incelenmesi. | CONTRIBUTING'de tanımlı süreç; her commit'in ayrı reviewer onayı aldığı iddia edilmez. |
| Definition of Done | İşin teslim edilebilir olması için ortak koşullar. | Build, test, dokümantasyon ve review beklentileri. |
| Retrospective | Yapılan çalışma ve iyileştirme alanlarını değerlendirme. | Gün sonu öz değerlendirme bu düşünme biçimini destekler; resmî Scrum uygulandığı iddia edilmez. |

## 2. SaaS ve Multi-Tenancy

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| SaaS | Yazılımın bir hizmet olarak sunulması modeli. | Ürünün hedef modeli; ücretli abonelik/faturalama sistemi uygulanmış değildir. |
| Multi-Tenancy | Tek uygulamanın birden fazla kuruma hizmet vermesi. | Atlas, Poyraz ve Meridyen aynı API ve veritabanını kullanır. |
| Tenant | Verileri ve kullanıcıları ayrı ele alınan firma kapsamı. | Tenant entity'si ve TenantId alanı. |
| Tenant Isolation | Bir firmanın başka firmanın verisine erişememesi. | Query filter, yazma kontrolü, kaynak yetkisi ve composite FK katmanları. |
| Tenant Context | İsteğin hangi firmaya ait olduğunu belirleyen bağlam. | CurrentUser doğrulanmış tenant claim'ini okur. |
| Shared Database | Firmaların aynı veritabanını paylaşması. | Ayrım TenantId ile yapılır; firma başına ayrı DB yoktur. |
| Provisioning | Yeni firma ve gerekli başlangıç kaynaklarını oluşturma. | Development seed firma oluşturur; self-service signup yoktur. |

## 3. Git ve repository yönetimi

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Repository | Kaynak dosyaları ve değişiklik geçmişinin bütünü. | NovaDesk yerel Git repository'si. |
| Monorepo | Birden fazla uygulama/parçanın tek repository'de tutulması. | Backend, frontend, test ve altyapı aynı repository'dedir. |
| Working Tree | Diskte üzerinde çalışılan dosyalar. | Commit öncesi git status ile kontrol edilir. |
| Staging Area | Sonraki commit'e seçilmiş değişiklikler. | Yalnızca ilgili dosyalar git add ile seçilir. |
| Commit | Seçilmiş değişiklikleri geçmişte bir snapshot olarak kaydetme. | Gerçek geliştirme ve dokümantasyon aşamaları kaydedilir. |
| Commit Hash | Commit içeriğini ve geçmiş bağını tanımlayan kimlik. | Teslim raporları ve uzak commit doğrulamasında kullanılır. |
| Branch | Ayrı bir değişiklik hattı. | Ana dal main; CONTRIBUTING görev dalı kuralları içerir. |
| Remote | Yerel repository'nin uzak hedef tanımı. | GitHub yayını öncesi sahibi ve URL'si doğrulanmalıdır. |
| Push | Yerel commit'leri uzak repository'ye gönderme. | Yayın adımı; hazırlık veya commit ile aynı işlem değildir. |
| Pull Request | Bir dalın değişikliklerini review ve birleştirmeye sunma. | PR şablonu bulunur; mevcut her değişiklik için PR açıldığı iddia edilmez. |
| Conventional Commits | Commit mesajlarını type/scope ile yapılandırma yaklaşımı. | feat, fix, docs ve chore gibi tipler. |
| .gitignore | Takip edilmeyen dosyaları Git'e eklenmekten dışlama kuralları. | .env, build çıktıları ve yerel test sonuçları dışlanır; eski commit'teki secret'ı silmez. |

## 4. Geliştirme ortamı

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| SDK | Derleme ve geliştirme araç seti. | .NET SDK ile restore/build/test yapılır. |
| Runtime | Derlenmiş uygulamanın çalışmasını sağlayan ortam. | Backend runtime image'ında ASP.NET Core bulunur. |
| Package Manager | Bağımlılıkları çözümleyip yükleyen araç. | NuGet ve npm kullanılır. |
| Dependency | Uygulamanın ihtiyaç duyduğu paket veya bileşen. | EF Core, React ve TanStack Query gibi paketler. |
| Lockfile | Çözümlenmiş bağımlılık sürümlerini kaydeden dosya. | Frontend package-lock.json, npm ci için kullanılır. |
| Environment Variable | Çalışma ortamından verilen ayar. | JWT key, connection string ve seed parolası. |
| Development / Production | Geliştirme ve canlı çalışma ortamlarını ayıran profiller. | Development'da seed/OpenAPI; Production'da Secure refresh cookie. |
| Port | Ağ üzerinde servisin dinlediği uç numarası. | Varsayılan frontend 5175, backend 5085. |
| Loopback | Yalnızca aynı bilgisayardan erişilen ağ adresi. | Compose host portları 127.0.0.1'e bağlanır. |

## 5. Docker ve DevOps

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Docker Image | Uygulama ve çalışma ortamının paketlenmiş şablonu. | Backend ve frontend Dockerfile'larla üretilir. |
| Container | Image'ın izole çalışan örneği. | novadesk backend, frontend ve postgres servisleri. |
| Dockerfile | Image üretim adımlarını tanımlar. | Build ve runtime aşamaları ayrı dosya talimatlarıdır. |
| Multi-Stage Build | Derleme ile son çalışma image'ını ayırma. | SDK/Node build çıktıları daha küçük runtime katmanına aktarılır. |
| Docker Compose | Birbiriyle ilişkili servisleri birlikte tanımlama. | Project adı novadesk olan üç servis. |
| Named Volume | Container ömründen bağımsız kalıcı veri alanı. | novadesk_postgres_data PostgreSQL verisini korur. |
| Container Network | Container'ların birbirine ulaşabildiği ağ. | Backend postgres adına; Nginx backend adına erişir. |
| Reverse Proxy | İstemci isteğini arka servise ileten sunucu. | Nginx /api isteklerini backend'e yönlendirir. |
| Health Check | Servisin yanıt ve hazır olma durumunu kontrol etme. | Compose healthcheck ve API sağlık endpoint'leri. |
| Liveness | Sürecin yanıt verebildiğini gösteren kontrol. | /health/live veritabanı erişimi gerektirmez. |
| Readiness | Servisin trafik karşılamaya hazır olmasını kontrol etme. | /health/ready DB bağlantısını kontrol eder; tüm iş akışlarını test etmez. |
| CI | Değişikliklerin otomatik build/test kontrollerinden geçirilmesi. | GitHub Actions workflow'u tanımlıdır; uzak sonuç ayrıca doğrulanır. |
| CD | Dağıtımın otomatik veya kontrollü teslim zinciri. | Öğrenme kapsamında; production'a otomatik dağıtım yoktur. |
| Artifact | Derleme veya test sonucunda üretilen çıktı. | Frontend dist, backend publish ve CI test raporları. |

## 6. Yazılım mimarisi

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Modular Monolith | Tek deploy edilen uygulamada sorumlulukları modüllere ayırma. | Identity, Tenancy ve Tickets tek API içindedir. |
| Feature-Based Architecture | Dosyaları teknik tür yerine iş özelliği etrafında gruplama. | Backend Modules klasörleri; frontend'in tamamının bu düzene ayrıldığı iddia edilmez. |
| Module | Bir iş alanının modellerini ve davranışlarını bir araya getiren bölüm. | Üç backend modülünün model ve endpoint dosyaları. |
| Infrastructure | Ortak teknik erişim ve çalışma hizmetleri. | DbContext, migration, seed ve hata işleme. |
| Separation of Concerns | Farklı sorumlulukları anlaşılır sınırlarla ayırma. | UI, HTTP endpoint, domain kuralı ve DB yapılandırması ayrılır. |
| Domain Model | Ürünün kavramlarını ve kurallarını temsil eden model. | Ticket, Tenant ve TicketWorkflow. |
| State Machine | Durumlar ve izin verilen geçişlerin modeli. | TicketWorkflow geçerli talep durum geçişlerini sınırlar. |
| Microservice | Bağımsız dağıtılan iş servisleri yaklaşımı. | Öğrenme kapsamında; NovaDesk backend'i microservice değildir. |

## 7. ASP.NET Core ve Dependency Injection

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| ASP.NET Core | .NET üzerinde web/API uygulama çatısı. | Program.cs uygulamayı kurar ve HTTP pipeline'ını tanımlar. |
| Minimal API | HTTP handler'larını endpoint eşlemeleriyle tanımlama. | MapGet/MapPost/MapPut ve MapGroup kullanılır; MVC controller yoktur. |
| Dependency Injection | Bağımlılığı nesnenin içinde üretmek yerine dışarıdan sağlama. | DbContext, UserManager ve authorization service handler'a verilir. |
| Service Registration | Hizmetin DI container'a kaydedilmesi. | AddScoped, AddDbContext ve Identity kayıtları. |
| Scoped Lifetime | Bir scope boyunca aynı hizmet örneğini kullanma. | HTTP isteği başına DbContext ve CurrentUser gibi scoped servisler. |
| Service Scope | Scoped nesnelerin ömrünü belirleyen sınır. | HTTP request scope'u ve seed'deki açık CreateScope. |
| Singleton Lifetime | Uygulama boyunca tek hizmet örneği. | Öğrenme kapsamında; tenant'a ait mutable durumu singleton'da tutma yaklaşımı kullanılmaz. |
| Transient Lifetime | Her çözümlemede yeni örnek üretme. | Öğrenme kapsamında; uygulamanın kendi temel kayıtları scoped'dur. |
| HttpContext | İsteğin kullanıcı, header, cookie ve yanıt bilgileri. | Auth handler ve endpoint'lerde kullanılır. |
| IHttpContextAccessor | DI üzerinden geçerli HttpContext'e erişim. | CurrentUser claim okuması. |

## 8. REST API ve HTTP

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| REST API | Kaynakları HTTP üzerinden ele alan API yaklaşımı. | /tickets, /users gibi kaynaklar; status/assignment için eylem endpoint'leri de vardır. |
| Endpoint | Belirli method ve path için isteği karşılayan giriş. | GET /api/tickets ve POST /api/tickets. |
| HTTP Method | İsteğin okuma veya yazma amacını belirtir. | GET okur, POST oluşturur/işlem yapar, PUT günceller. |
| Request Body | İstekle taşınan veri gövdesi. | Yeni talep başlığı, açıklaması, kategorisi ve önceliği. |
| Response | Sunucunun status, header ve body içeren yanıtı. | Oluşturmada 201 ve talep JSON'u. |
| Header | İstek/yanıt metadata alanı. | Authorization, Content-Type ve Origin. |
| JSON | Veri alışverişinde kullanılan metin biçimi. | DTO ve yanıtlar camelCase JSON taşır. |
| Query String | URL'deki filtre ve sayfalama parametreleri. | search, status, priority, page ve pageSize. |
| Pagination | Veriyi sayfalar halinde döndürme. | API üst sınırı 100 kayıt/sayfadır. |
| OpenAPI | API sözleşmesini makinece okunabilir tanımlama biçimi. | Development /openapi/v1.json; ayrı Swagger UI yoktur. |

## 9. HTTP durum kodları

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| 200 OK | İstek başarılı, yanıt verisi dönebilir. | Liste, detay ve login. |
| 201 Created | Yeni kaynak oluşturuldu. | Talep ve kullanıcı oluşturma. |
| 204 No Content | Başarılı işlem; yanıt gövdesi yok. | Logout, yorum ve bazı güncellemeler. |
| 400 Bad Request | İstek veya iş kuralı geçersiz. | Validation ve geçersiz durum geçişi. |
| 401 Unauthorized | Geçerli kimlik doğrulaması yok. | Eksik/geçersiz token veya iptal edilmiş session. |
| 403 Forbidden | İstek için gerekli yetki yok. | Customer'ın kullanıcı yönetimine erişmesi. |
| 404 Not Found | Kaynak bulunamadı veya erişilebilir değil. | Başka tenant/Customer talebinin varlığını açığa çıkarmayan yanıt. |
| 409 Conflict | Mevcut durumla çakışma. | Eski version ile update veya kayıtlı e-posta. |
| 429 Too Many Requests | İstek hızı sınırı aşıldı. | Auth Rate Limiting. |
| 500 Internal Server Error | Beklenmeyen sunucu hatası. | Merkezi handler ayrıntıyı istemciye açmaz. |
| 503 Service Unavailable | Servis hazır değil. | DB bağlantısı başarısız readiness kontrolü. |

## 10. Middleware ve Request Lifecycle

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Middleware | HTTP isteğini işleyen ve sıradaki adıma aktarabilen bileşen. | Exception handling, CORS, auth ve rate limit bileşenleri. |
| Middleware Pipeline | Bileşenlerin çalıştığı sıralı zincir. | Program.cs içindeki Use çağrılarıyla kurulur. |
| Request Lifecycle | İsteğin istemciden yanıt alınana kadar izlediği yol. | Sözlük sonunda talep oluşturma akışıyla gösterilir. |
| Short-Circuit | Pipeline'ın kalanını çalıştırmadan yanıt verme. | İzin verilmeyen auth Origin isteği 403 ile durdurulur. |
| Model Binding | HTTP girdisini .NET parametre ve nesnelerine dönüştürme. | JSON body CreateTicketRequest'e bağlanır. |
| DTO | API sınırından taşınacak alanları tanımlayan nesne. | TenantId/CreatedByUserId yazma DTO'sunda bulunmaz. |
| Validation | Girdinin biçim ve uzunluk koşullarını denetleme. | Input.Validate, property-targeted DataAnnotations kullanır. |
| Endpoint Group | Ortak prefix/politikayı paylaşan endpoint grubu. | /api/tickets authorization; /api/auth rate limit. |

## 11. Hata yönetimi ve Logging

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Exception | Normal akışı kesen hata nesnesi. | Domain hatası AppException ile taşınır. |
| Exception Handler | Hataları tutarlı yanıt biçimine çeviren bileşen. | ApiExceptionHandler. |
| ProblemDetails | HTTP hata ayrıntılarını yapılandırılmış biçimde taşıma. | Uygulama hatalarında status, title ve traceId; tüm framework yanıtlarının body'si aynı değildir. |
| Trace ID | Bir isteği ilgili log kaydıyla eşleştiren kimlik. | HttpContext.TraceIdentifier yanıta eklenir. |
| Structured Logging | Log'u alanları ayrılmış veri olarak yazma. | JSON console provider ve LogError parametreleri. |
| Log Level | Log önem düzeyinin sınıflandırılması. | Information, Warning ve Error yapılandırması. |
| Sensitive Data Logging | Gizli verinin loga düşmesi riski. | Parola/token/body bilinçli olarak uygulama loguna yazılmaz; merkezi harici log servisi yoktur. |

## 12. React ve TypeScript

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| React | Bileşen tabanlı kullanıcı arayüzü kütüphanesi. | Login, dashboard, liste ve detay ekranları. |
| Component | Tekrar kullanılabilen UI birimi. | PageHeader, TicketTable, Loading ve ErrorState. |
| Props | Bileşene dışarıdan verilen değerler. | TicketList'in mine parametresi. |
| Hook | React yaşam döngüsü ve durum API'lerine erişen fonksiyon. | useState ve useEffect. |
| Local State | Yalnızca arayüze ait yerel durum. | Arama alanı, form görünürlüğü ve yorum metni. |
| TypeScript | JavaScript'e statik tip denetimi ekleyen dil. | User, Ticket ve Session tipleri. |
| Union Type | Değerin belirli tip/değer seçeneklerinden biri olması. | Status ve Role string union'ları. |
| JSX / TSX | UI yapısını JavaScript/TypeScript içinde ifade etme. | main.tsx ve pages.tsx. |
| Controlled Input | Form değerini React state ile yönetme. | Talep listesi filtreleri ve yorum textarea'sı. |
| Strict Mode | Geliştirmede ek React davranış kontrolleri. | Kök uygulama StrictMode ile sarılır. |

## 13. Frontend Routing

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| SPA | Sayfa geçişlerini istemcide yöneten uygulama modeli. | React istemcisi ve Nginx index.html fallback'i. |
| React Router | URL ile UI bileşenlerini eşleştiren kütüphane. | BrowserRouter, Routes ve Route. |
| Route Parameter | URL'de değişken kaynak kimliği. | /tickets/:id ve useParams. |
| Nested Route | Ortak layout altında alt route. | Layout içindeki Outlet sayfaları gösterir. |
| Navigation Guard | UI'da erişim/yönlendirme koşulu. | AdminGuard; backend authorization yerine geçmez. |
| Redirect | Kullanıcıyı başka route'a yönlendirme. | Oturumsuz kullanıcı için /login. |

## 14. TanStack Query ve veri yönetimi

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| TanStack Query | Sunucu verisinin istemcide alınması ve güncelliğini yönetme. | Liste, detay, dashboard ve kullanıcı sorguları. |
| Server State | Kaynağı sunucu olan, istemcinin kopyasını tuttuğu veri. | Talep durumu ve kullanıcı listesi. |
| Query | Veri okuma işlemi. | useQuery ile GET çağrısı. |
| Mutation | Sunucudaki veriyi değiştiren işlem. | useMutation ile talep oluşturma ve durum güncelleme. |
| Query Key | Cache kaydını tanımlayan dizi. | ['ticket', id] veya filtreleri içeren ['tickets', ...]. |
| QueryClient | Query cache ve işlemleri yöneten nesne. | Uygulamanın ortak queryClient örneği. |
| Stale Time | Verinin ne kadar süre güncel sayılacağı. | Varsayılan staleTime 20000 ms; otomatik periyodik polling değildir. |
| Retry | Başarısız sorguyu yeniden deneme. | Query varsayılanında retry: 1. |
| Loading / Error / Empty State | Bekleme, hata ve kayıt yok durumlarının UI karşılığı. | Ortak Loading, ErrorState ve Empty bileşenleri. |

## 15. Cache ve Cache Invalidation

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Cache | Verinin tekrar kullanım için saklanan kopyası. | TanStack Query tarayıcı belleğinde server-state cache'i tutar. |
| Cache Invalidation | Cache verisini güncelliğini yitirmiş olarak işaretleme. | Mutasyon sonrası ilgili query key'lerde invalidateQueries. |
| Refetch | Sunucudan veriyi tekrar isteme. | Aktif ve invalid edilmiş query'ler varsayılan davranışla yeniden alınabilir. |
| Cache Clear | Cache kayıtlarını kaldırma. | Login/logout/oturum kaybında queryClient.clear. |
| Cache Key Isolation | Farklı veri kümelerini farklı anahtarlarla ayırma. | Filtre/sayfa query key'e katılır; hesap değişiminde cache temizlenir. |
| Distributed Cache | Süreçler arasında paylaşılan sunucu cache'i. | Öğrenme kapsamında; Redis veya benzeri altyapı yoktur. |

## 16. C# ve Entity Framework Core

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Record | Veri taşıyan tip tanımlama biçimi. | Request DTO'ları record'dur. |
| Nullable Reference Types | Null kullanımını derleme sırasında denetlemeye yardımcı olur. | Backend Nullable enable; nullable assignee gibi alanlar. |
| Async / Await | IO beklerken iş parçacığını gereksiz bloklamayan akış. | EF sorguları ve SaveChangesAsync. |
| ORM | Nesne modeli ile ilişkisel veritabanını eşleyen araç. | Entity Framework Core. |
| DbContext | Sorgu, değişiklik takibi ve kaydetme çalışma bağlamı. | AppDbContext, IdentityDbContext'ten türetilir. |
| DbSet | Bir entity kümesine sorgu/yazma girişi. | Tickets, Categories, Comments ve Sessions. |
| LINQ | .NET koleksiyon/sorgu ifade dili. | Filtreleme, join, projection ve sayfalama. |
| IQueryable | Henüz çalıştırılmamış, sağlayıcının çevireceği sorgu. | Ticket listesine koşullar biriktirilir. |
| Projection | Yalnızca gereken alanları seçme. | Liste endpoint'i Select ile yanıt alanlarını çıkarır. |
| Change Tracker | Yüklenen entity değişikliklerini izleyen EF mekanizması. | Update ve tenant yazma kontrolü. |
| AsNoTracking | Okunan entity'leri değişiklik takibine almama. | Liste ve bazı salt okunur sorgular. |
| Global Query Filter | Entity sorgularına varsayılan koşul ekleme. | TenantId == current tenant filtreleri. |
| IgnoreQueryFilters | Varsayılan filtreleri açıkça kaldırma. | Login/refresh bootstrap, token doğrulaması ve seed gibi sınırlı akışlar. |
| Migration | Model değişikliğini veritabanı şema adımlarına çevirme. | InitialSchema ve sonraki değişikliklerin altyapısı. |
| Model Snapshot | EF'in son migration modelinin kaydı. | AppDbContextModelSnapshot. |
| Seed Data | Geliştirme için başlangıç örnek verileri. | Üç sentetik firma; yalnızca Development initialization. |

## 17. Veritabanı ilişkileri ve kısıtlamalar

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Entity | Veritabanında temsil edilen iş nesnesi. | Ticket, ApplicationUser, TenantSettings. |
| Primary Key | Satırı benzersiz tanımlayan anahtar. | Guid Id; TenantSettings için TenantId. |
| Foreign Key | Başka kayda geçerli ilişki kurulmasını zorunlu kılan anahtar. | Talebin kategori ve kullanıcı ilişkileri. |
| Composite Foreign Key | Birden fazla alanı birlikte kullanan ilişki anahtarı. | TenantId ve kullanıcı/kategori/talep Id birleşimi. |
| Alternate Key | Primary key dışında ilişki hedefi olabilen benzersiz anahtar. | TenantId + Id kombinasyonu. |
| Referential Integrity | İlişkilerin mevcut ve geçerli satırlara işaret etmesi. | FK ve Restrict delete davranışıyla korunur. |
| One-to-One | İki entity arasında bire bir ilişki. | Tenant ile TenantSettings. |
| One-to-Many | Bir kayda bağlı birden fazla kayıt ilişkisi. | Talep ile yorum ve geçmiş satırları. |
| Unique Constraint | Aynı anahtar değerinin tekrarlanmasını engeller. | Tenant slug ve tenant içi normalized email uniqueness. |
| Index | Belirli sorgularda erişimi hızlandıran veri yapısı. | Tenant, status, owner ve zaman alanları üzerinde. |
| Composite Index | Birden çok sütunu sıralı kullanan index. | TenantId + Status + CreatedAt. |
| DeleteBehavior.Restrict | Bağımlı ilişki varken silmeyi sınırlama. | Geçmiş ve kullanıcı/talep referanslarını korur. |
| Row-Level Security | Veritabanının satır erişim politikasını kendisinin uygulaması. | Öğrenme kapsamında; PostgreSQL RLS politikası tanımlı değildir. |

## 18. Transaction ve Concurrency

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Transaction | İlişkili DB değişikliklerini tek tutarlı işlem sınırına alma. | Kullanıcı/rol güncellemesi ve firma seed'i. |
| Atomicity | İşlemin bütünüyle uygulanması veya uygulanmaması. | Ticket ve history tek SaveChanges transaction'ında kaydedilir. |
| Commit | Transaction değişikliklerini kalıcı hale getirme. | Açık transaction'larda CommitAsync; Git commit'ten farklıdır. |
| Rollback | Tamamlanamayan transaction değişikliklerini geri alma. | Commit edilmeyen transaction dispose edildiğinde geri alınır. |
| Concurrency | Aynı veriye eşzamanlı işlemlerin erişmesi. | Bir talebi iki personelin güncellemesi olasılığı. |
| Race Condition | Sonucun işlemlerin beklenmeyen sırasına bağlı olması. | Son aktif Admin ve eşzamanlı refresh gibi kritik akışlarda dikkate alınır. |
| Lost Update | Bir güncellemenin diğerini fark etmeden ezmesi. | Ticket version kontrolüyle engellenmeye çalışılan durum. |
| Consistency | İşlemler sonrası veri kurallarının korunması. | FK, durum geçişi ve son Admin kuralları birlikte katkı sağlar. |

## 19. Optimistic Concurrency ve Pessimistic Locking

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Optimistic Concurrency | Uzun süre kilitlemeden, yazarken değişiklik çakışmasını saptama. | Ticket ve AuthSession version alanları. |
| Concurrency Token | Okunan/yazılan sürümün eşleşmesini denetleyen alan. | EF IsConcurrencyToken ile işaretlenen Guid Version. |
| Version Check | İstemcinin gördüğü sürümle güncel sürümü karşılaştırma. | Talep edit/status/assignment DTO'su version taşır. |
| DbUpdateConcurrencyException | EF güncellemesi beklenen satır/sürümü bulamadığında oluşan hata. | Merkezi handler 409 yanıtına çevirir. |
| Pessimistic Locking | Kritik işlem sırasında başka yazmaları bekletmek üzere kilit alma. | User update transaction'ında tenant satırı kilitlenir. |
| Row-Level Lock | Belirli DB satırındaki eşzamanlı işlemleri sınırlayan kilit. | Tenant satırına alınır; bütün tabloyu kilitleme değildir. |
| SELECT FOR UPDATE | Seçilen satırı transaction sonuna kadar yazma kilidiyle tutan SQL. | Son aktif Admin kontrolüyle ilişkili user update akışı. |
| Deadlock | İşlemlerin birbirlerinin kilidini beklemesi. | Öğrenme kapsamında; özel deadlock retry altyapısı yoktur. |

## 20. Authentication ve kullanıcı kimliği

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Authentication | Kullanıcının kimliğini doğrulama. | Tenant/e-posta/parola login'i ve JWT Bearer. |
| ASP.NET Core Identity | Kullanıcı, parola ve rol yönetim altyapısı. | ApplicationUser, UserManager ve RoleManager. |
| Password Hashing | Parolayı geri çözülmesi amaçlanmayan doğrulama çıktısı olarak saklama. | Identity parola hasher'ı; düz metin parola DB'de tutulmaz. |
| Password Policy | Parolanın sağlaması gereken kurallar. | En az 12 karakter ve Identity karmaşıklık koşulları. |
| Account Lockout | Hatalı girişler sonrası geçici kilitleme. | Beş başarısız deneme sonrası 15 dakika. |
| ClaimsPrincipal | Doğrulanmış kimliğin claim'lerini taşıyan nesne. | HttpContext.User üzerinden okunur. |
| Security Stamp | Kullanıcı güvenlik durumunun sürüm benzeri işareti. | Session'a alınan stamp güncel user stamp'i ile karşılaştırılır. |
| Session Revocation | Oturumun süresi bitmeden geçersiz kılınması. | Logout revoked işaretler; stamp/aktiflik değişikliği oturumu reddettirir. |
| AuthSession | Uygulamanın sunucuda tuttuğu oturum kaydı. | UserId, TenantId, refresh hash, expiry, revoked ve version içerir. |

## 21. JWT, Access Token ve Refresh Token

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| JWT | Claim'leri taşıyan imzalı token biçimi. | HMAC SHA-256 ile imzalanır; içeriği şifreli değildir. |
| Claim | Kimlik hakkında doğrulanmış alan. | User Id, tenant_id, rol ve sid. |
| Issuer | Token'ı veren otorite kimliği. | Jwt:Issuer değeri doğrulanır. |
| Audience | Token'ın hedeflediği uygulama kimliği. | Jwt:Audience değeri doğrulanır. |
| Signing Key | Token imzasını oluşturma/doğrulama anahtarı. | Ortamdan gelen en az 32 byte Jwt:Key; repository'ye yazılmaz. |
| Access Token | API çağrılarında kullanılan kısa ömürlü erişim token'ı. | 10 dakika; frontend belleğinde, Bearer header'da. |
| Bearer Token | Sahip olan istemcinin erişim için sunduğu token. | Authorization header biçimi. |
| Refresh Token | Yeni access token almak için kullanılan uzun ömürlü secret. | Rastgele 48 byte; HttpOnly cookie, DB'de hash. |
| Token Rotation | Yenilemede eski token yerine yenisini üretme. | Refresh hash ve version yenilenir. |
| Replay | Daha önce kullanılmış token/isteğin yeniden sunulması. | Eski refresh hash'i rotasyon sonrası kabul edilmez; tüm token ailesini iptal eden özel sistem yoktur. |
| Single-Flight | Aynı anda gereken aynı işi tek ortak promise/işleme toplama. | api.ts içindeki refreshPromise; tarayıcı sekmeleri arasında ortak kilit değildir. |
| Expiration | Token/session için bitiş zamanı. | JWT süresi ve session'ın 7 günlük mutlak ömrü ayrı kontrol edilir. |
| Clock Skew | Saat farklılıkları için küçük süre toleransı. | JWT doğrulamasında 15 saniye. |
| Hashing | Veriden tek yönlü özet üretme. | Refresh token için SHA-256; parola için Identity'nin farklı hash mekanizması. |
| Encryption | Anahtarla geri çözülebilen gizlilik dönüşümü. | Öğrenme kapsamında; JWT imzası veya refresh hash'i encryption değildir, uygulama alan şifrelemesi yoktur. |

## 22. Authorization ve uygulama güvenliği

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Authorization | Doğrulanmış kullanıcının hangi işlemi yapabileceğine karar verme. | Rol politikaları ve TicketAccessHandler. |
| RBAC | Yetkileri roller üzerinden sınırlama. | Admin, SupportAgent ve Customer. |
| Resource-Based Authorization | Yetkiyi erişilen somut kaynağa göre değerlendirme. | Talebin tenant'ı ve Customer sahipliği kontrol edilir. |
| Authorization Policy | Bir erişim kararının ortak gereksinimleri. | TicketAccess ve endpoint role gereksinimleri. |
| IDOR | Kaynak kimliği değiştirilerek yetkisiz veri erişimi riski. | Tenant scope ve sahiplik denetimiyle sınırlandırılır; negatif testleri vardır. |
| Defense in Depth | Tek kontrole güvenmek yerine katmanlı koruma. | JWT/session, role/resource kontrolü, query filter, write guard ve FK. |
| HttpOnly | Cookie'nin JavaScript tarafından okunmasını engelleyen bayrak. | nd_refresh cookie'si; tek başına tüm XSS etkilerini önlemez. |
| Secure Cookie | Cookie'nin yalnızca HTTPS üzerinden gönderilmesi kuralı. | Development dışında etkin; yerel HTTP demo istisnası vardır. |
| SameSite | Cookie'nin cross-site isteklerde gönderimini sınırlama. | Refresh cookie Strict kullanır. |
| CORS | Tarayıcının farklı origin'den yanıt okumaya izinlerini yönetme. | Belirli AllowedOrigins listesi; backend authorization yerine geçmez. |
| CSRF | Tarayıcının mevcut oturumuyla istem dışı istek gönderilmesi riski. | SameSite ve auth POST Origin kontrolü katkı sağlar; genel anti-forgery token sistemi yoktur. |
| XSS | Güvenilmeyen içeriğin sayfada script olarak çalışması riski. | React metin render'ı ve Nginx CSP; ayrı HTML sanitization servisi yoktur. |
| CSP | Tarayıcının hangi kaynaklardan içerik çalıştırabileceğini sınırlayan politika. | Nginx Content-Security-Policy; CSS için unsafe-inline izni vardır. |
| Rate Limiting | Belirli zamanda işlenen istek sayısını sınırlama. | Auth grubunda IP başına fixed window; instance'lar arası dağıtık limit değildir. |
| Input Validation | Gelen değerin izin verilen biçim/aralıkta olmasını denetleme. | DTO annotation'ları ve domain kontrolleri birlikte kullanılır. |
| Secret Management | Parola ve anahtarları güvenli konumda yönetme. | Yerel .env ve environment config; harici secret vault entegrasyonu yoktur. |
| Parameterized SQL | Değerleri SQL metninden ayrı parametrelerle iletme. | LINQ sağlayıcısı ve ExecuteSqlInterpolatedAsync; metin birleştirmeyle query üretilmez. |

## 23. Test ve yazılım kalitesi

| Teknik terim | Türkçe açıklaması | NovaDesk'teki kullanımı |
|---|---|---|
| Unit Test | Dar bir davranışı bağımlılıklardan mümkün olduğunca ayırarak test etme. | Workflow, authorization handler ve DTO validation testleri. |
| Integration Test | Birden çok bileşenin birlikte davranışını sınama. | HTTP kabul scripti çalışan API ve gerçek PostgreSQL'i birlikte kullanır. |
| Regression Test | Daha önce bulunan hatanın geri gelmediğini kontrol etme. | Dokuz DTO validation senaryosu. |
| Acceptance Test | Kabul kriterlerini gözlenebilir sonuçlarla doğrulama. | Login, ticket lifecycle ve tenant negatif senaryoları. |
| Smoke Test | Temel akışların çalıştığını hızlıca kontrol etme. | smoke.mjs temel smoke kapsamından daha geniş 76 kabul kontrolü içerir. |
| Assertion | Beklenen ve gerçekleşen sonucu karşılaştıran test ifadesi. | xUnit Assert ve Node assert. |
| Test Fixture | Testin başlangıç bağlamı/verisi. | Sentetik entity'ler ve Development seed hesapları. |
| Negative Test | Yetkisiz veya hatalı girdinin reddedilmesini doğrulama. | Cross-tenant erişimde 404, rol ihlalinde 403 beklentisi. |
| Test Coverage | Kod/davranış kapsamının testlerle ne ölçüde ele alındığı. | Test sayısı raporlandı; coverage yüzdesi ölçülmüş gibi sunulmaz. |
| Type Checking | Tip uyumsuzluklarını çalıştırmadan saptama. | tsc -b ve TypeScript strict. |
| Linting | Statik kod kurallarını denetleme. | ESLint; runtime doğruluğunun kanıtı değildir. |
| Build | Kaynağı çalıştırılabilir/dağıtılabilir çıktıya dönüştürme. | dotnet build ve Vite build. |
| Manual Testing | İnsan tarafından uygulama davranışının incelenmesi. | Geliştiricinin Day 001 gözlemleri; otomatik browser QA'dan ayrıdır. |
| Test Report | Çalıştırılan testlerin kayıtlı sonucu. | TRX ve JSON çıktıları yerelde tutulur; önceki sonuçlar verification.md'de özetlenir. |

## Karıştırılabilecek kavramlar

| Kavramlar | Temel fark |
|---|---|
| Authentication / Authorization | Kim olduğunuzu doğrulamak ile belirli işleme/kaynağa izninizi değerlendirmek farklıdır. |
| RBAC / Resource-Based Authorization | Rol işlem türünü sınırlar; kaynak kontrolü hangi talebe erişileceğini değerlendirir. |
| Tenant Isolation / Customer Ownership | Firma sınırı içindeki veriler de her Customer'a açık değildir; sahiplik ayrıca denetlenir. |
| Global Query Filter / Row-Level Security | İlki EF sorgu katmanında; ikincisi DB motorundadır. NovaDesk yalnızca ilkini kullanır. |
| Access Token / Refresh Token | Access API çağrısında; refresh yeni erişim token'ı almakta kullanılır. |
| Signing / Hashing / Encryption | İmza bütünlük/üretici doğrular; hash tek yönlü özet üretir; encryption gizlilik için geri çözülebilir dönüşümdür. |
| Security Stamp / Session Revocation | Stamp kullanıcı güvenlik durumunu temsil eder; revocation oturum erişiminin geçersiz kılınmasıdır. |
| CORS / CSRF | CORS cross-origin yanıt okumasını düzenler; CSRF istem dışı yetkili istek riskidir. |
| HttpOnly / Secure / SameSite | Sırasıyla script erişimi, aktarım protokolü ve cross-site cookie gönderimini sınırlar. |
| Optimistic Concurrency / Pessimistic Locking | İlki yazarken sürüm çakışmasını bulur; ikincisi kritik bölümde diğer işlemleri bekletir. |
| Row-Level Lock / Row-Level Security | Satır kilidi concurrency'yi; satır güvenlik politikası erişim yetkisini yönetir. |
| Primary Key / Alternate Key / Foreign Key | Satırın ana kimliği, alternatif benzersiz ilişki hedefi ve başka satıra referansı farklıdır. |
| Git Commit / Transaction Commit | Biri kaynak geçmişini; diğeri DB transaction'ının kalıcılaşmasını ifade eder. |
| Local State / Server State | Yerel form görünürlüğü ile sunucunun yetkili olduğu talep verisi farklıdır. |
| Stale Time / Refetch Interval | Güncel sayılma süresi, periyodik sorgu zamanlayıcısı değildir; uygulamada refetch interval tanımlı değildir. |
| Cache Invalidation / Cache Clear | İlki güncelliği geçersiz kılar; ikincisi cache kayıtlarını kaldırır. |
| Unit Test / Integration Test / Acceptance Test | Dar davranış, bileşen birlikteliği ve kabul kriterleri farklı test odaklarıdır; kapsamlar kesişebilir. |
| Liveness / Readiness | Sürecin yanıtı ile bağımlılığıyla hizmete hazır olması ayrı kontrollerdir. |
| Monorepo / Modular Monolith | İlki repository düzenini; ikincisi uygulamanın modül ve deploy yapısını anlatır. |

## Talep oluşturma Request Lifecycle'ı

1. **Routing ve form:** React Router `/tickets/new` için CreateTicket bileşenini gösterir. `useQuery` kategori listesini API'den alır. Formdaki zorunlu alan/uzunluk kontrolleri kullanıcıya yardımcı olur; backend validation'ın yerine geçmez.
2. **Mutation:** Form submit edildiğinde FormData'dan title, description, categoryId ve priority çıkarılır. `useMutation` ortak `api` fonksiyonuyla `POST /api/tickets` isteğini başlatır.
3. **HTTP isteği:** JSON body ve `Content-Type: application/json` gönderilir. Bellekteki Access Token `Authorization: Bearer ...` header'ına eklenir. Docker'da Nginx, host geliştirmede Vite `/api` isteğini backend'e proxy eder.
4. **Middleware Pipeline:** Exception handler akışı sarar; güvenlik header'ları, CORS, Rate Limiter, Authentication ve Authorization middleware'leri çalışır. Rate limit politikası auth endpoint grubuna bağlıdır; talep oluşturma endpoint'ine aynı auth limiti uygulanmış değildir.
5. **Authentication:** JWT imzası, Issuer, Audience ve süre doğrulanır. `OnTokenValidated` session'ın iptal/expiry durumunu, kullanıcı ve tenant aktifliğini, üyelik eşleşmesini ve Security Stamp'i DB üzerinden denetler. Başarısız kontrol isteği 401 ile durdurabilir.
6. **Authorization ve scope:** Tickets grubunda `RequireAuthorization` oturum gerektirir. `CurrentUser`, kullanıcı ve TenantId'yi doğrulanmış claim'lerden çözer. Yeni talep oluştururken henüz mevcut bir kaynak olmadığı için TicketAccessHandler çağrılmaz; bu handler mevcut talep okuma/değiştirme akışındadır.
7. **Model Binding ve DTO Validation:** JSON, CreateTicketRequest'e bağlanır. `Input.Validate` property annotation'larını denetler. İstemci TenantId veya CreatedByUserId gönderse bile bunlar DTO alanı değildir ve sahiplik kaynağı kabul edilmez.
8. **Kategori ve domain:** Kategorinin mevcut firma kapsamında varlığı asenkron sorguyla kontrol edilir. Global Query Filter kategori okumasını sınırlar. Yeni Ticket'ın sahibi ve tenant'ı server-side belirlenir; başlangıç durumu Open'dır.
9. **Change Tracker:** Yeni Ticket ve Created türünde TicketHistory DbContext'e eklenir. SaveChangesAsync öncesi tenant write guard değişikliklerin geçerli firmaya ait olduğunu kontrol eder.
10. **Transaction ve veritabanı:** EF Core/Npgsql INSERT komutlarını üretir. Aynı SaveChanges içindeki ticket/history yazımı transaction kapsamında atomiktir. PostgreSQL anahtarları, alan kısıtlarını ve Composite Foreign Key ilişkilerini uygular. Başarısızlıkta kısmi talep/geçmiş yazımı kalmaması amaçlanır.
11. **Response:** Başarılı kaydetme sonrası API `201 Created`, kaynak adresi ve talep JSON'u döndürür. Beklenen validation/domain hatası veya beklenmeyen exception merkezi hata akışında uygun HTTP yanıtına dönüşür.
12. **Cache Invalidation ve navigasyon:** Mutation success callback'i `['tickets']` ve `['dashboard']` query'lerini invalid eder; yeni talebin detay route'una geçer. Detay kendi query key'iyle sunucudan yüklenir. Başarısız mutation hata state'inde kullanıcıya gösterilir.
13. **Oturum süresi dolmuşsa:** Ortak API istemcisi uygun 401 yanıtında refresh dener. Aynı sekmede Single-Flight promise ortak kullanılır; başarılı Token Rotation sonrası asıl istek bir kez yeniden denenir. Yenileme başarısızsa oturum temizlenir. Bu yan akış normal başarılı isteğin her seferinde çalıştığı anlamına gelmez.

## İncelenen kaynaklar

- [Program.cs — middleware ve DI](../../src/backend/NovaDesk.Api/Program.cs)
- [AppDbContext — filtre, ilişki ve yazma sınırı](../../src/backend/NovaDesk.Api/Infrastructure/AppDbContext.cs)
- [Errors — validation ve ProblemDetails](../../src/backend/NovaDesk.Api/Infrastructure/Errors.cs)
- [AuthEndpoints — token ve session](../../src/backend/NovaDesk.Api/Modules/Identity/AuthEndpoints.cs)
- [UserEndpoints — transaction ve kilit](../../src/backend/NovaDesk.Api/Modules/Identity/UserEndpoints.cs)
- [TicketEndpoints — talep akışı](../../src/backend/NovaDesk.Api/Modules/Tickets/TicketEndpoints.cs)
- [TicketAuthorization — kaynak yetkisi](../../src/backend/NovaDesk.Api/Modules/Tickets/TicketAuthorization.cs)
- [Frontend api — Single-Flight ve token yönetimi](../../src/frontend/src/api.ts)
- [Frontend main — routing ve QueryClient](../../src/frontend/src/main.tsx)
- [Frontend pages — query/mutation](../../src/frontend/src/pages.tsx)
- [Compose](../../compose.yaml), [Nginx](../../infra/nginx.conf), [xUnit testleri](../../tests/NovaDesk.Tests), [kabul scripti](../../scripts/smoke.mjs)

[README'ye dön](../../README.md) · [Day 001 raporu](../workdays/day-001.md)
