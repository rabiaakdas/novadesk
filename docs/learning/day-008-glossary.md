# İş günü 008 — Teknik kavramlar sözlüğü

Tarih: 10 Aralık 2026. [Günlük rapor](../workdays/day-008.md), mevcut auth kaynakları, testler ve ND-020 paket değişiklikleri temel alınmıştır.

**7 kategoride 51 kavram: 23 yeni odak, 28 pekiştirme.**

Önceki yedi sözlüğün terim satırları karşılaştırıldı; yazım varyantları ve Token Rotation/Refresh Token Rotation gibi aynı kavramlar birlikte değerlendirildi. Patch Version, önceki Semantic Versioning konusunun pekiştirmesidir. Yeni odak, bu belge dizisinde ilk ayrı ele alınan ayrıntıdır; kişinin kavramı ilk kez öğrendiği veya bağımsız yeterliliği ölçüldüğü anlamına gelmez. Genel Single-Flight ve Session Generation önceki günlerde vardır; generation kapsamlı paylaşımın ayrıntısı bugün ayrıca ele alınmıştır.

[Önceki sözlük](day-007-glossary.md) · [Gün 6](day-006-glossary.md) · [Gün 5](day-005-glossary.md) · [Gün 4](day-004-glossary.md) · [Gün 3](day-003-glossary.md) · [Gün 2](day-002-glossary.md) · [Gün 1](day-001-glossary.md)

## 1. Authentication ve oturum kapsamı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Authentication | Kimlik doğrulama | İsteğin hangi kullanıcıya ait olduğunu belirler. | JWT ve doğrulanmış backend oturumu korunur. | Pekiştirme |
| Session Generation | Oturum nesli | Eski asenkron işleri yeni oturumdan ayıran yerel sayaçtır. | api.ts merkezi sayaçtır; aynı kullanıcı yeniden login olduğunda da değişir. | Pekiştirme |
| Session Scope | Oturum kapsamı | Bir işlemin bağlı olduğu nesil ve kimlik bileşimidir. | Generation ile tenant, kullanıcı ve rol birlikte denetlenir. | Yeni odak |
| Session-scoped Request | Oturum kapsamlı istek | İsteğin başlangıç kimliğine bağlı kalmasıdır. | GET/POST/PUT/DELETE retry yeni kullanıcı kapsamını yakalayamaz. | Yeni odak |
| SessionScopeError | Oturum kapsamı hatası | Geçersizleşen kapsamı ayırt eden hata türüdür. | ApiError alt türü; yerel 401 sınıflandırması sunucudan 401 geldiği anlamına gelmez. | Yeni odak |
| Bootstrap | İlk oturumu kurma | Uygulama açılışındaki başlangıç durumunu oluşturur. | Null session, cookie refresh sonucu oturum kazanabilir. | Yeni odak |
| Identity Mismatch | Kimlik uyuşmazlığı | Beklenen ve dönen kullanıcı kapsamının farklı olmasıdır. | Refresh farklı tenant/kullanıcı/rol döndürürse eski istek devam etmez. | Yeni odak |
| Security Stamp | Güvenlik damgası | Kimlik güvenlik değişikliklerinde eski oturumları geçersizleştirmeyi destekler. | Backend rol/pasiflik güvenliği istemci generation kontrolünden bağımsızdır. | Pekiştirme |

## 2. Concurrency ve güvenli retry

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Single-Flight | Tek ortak işlem | Eşzamanlı çağrıların tek devam eden işi paylaşmasıdır. | Aynı generation refresh çağrıları ortak Promise kullanır. | Pekiştirme |
| Generation-scoped Single Flight | Nesil kapsamlı ortak işlem | Promise paylaşımını belirli oturum nesline sınırlar. | B2 için yeni generation eski refresh sonucunu kullanamaz. | Yeni odak |
| Session Race Condition | Oturum yarış durumu | Oturum değişimi ve geciken yanıtların sırasının sonucu etkilemesidir. | ND-014 kontrollü deneyleri eski istek ve callback davranışlarını ayırdı. | Pekiştirme |
| Deferred Promise | Kontrollü tamamlanan Promise | Testin istediği anda resolve/reject edebildiği asenkron sonuçtur. | 401 ve JSON parse sırasında login/logout sırası testlerde kurulur. | Yeni odak |
| Promise.finally | Sonlandırma işlemi | Promise başarı veya hatayla bitince çalışır. | Yalnızca aynı flight nesnesi hâlâ kayıtlıysa kayıt temizlenir. | Yeni odak |
| Late 401 | Gecikmiş 401 yanıtı | Eski token için yanıt gelirken aynı oturumda token yenilenmiş olabilir. | Token değişmişse ikinci refresh yerine güncel token ile tek retry yapılır. | Yeni odak |
| Retry | Yeniden deneme | Başarısız isteği kurala göre tekrar çalıştırır. | API retry başlangıç scope’unu korur; Query retry ScopeError için kapalıdır. | Pekiştirme |
| Fail-Closed | Belirsizlikte erişimi kapatma | Güvenlik koşulu doğrulanamadığında işlemi reddeder. | Refresh cookie sırası belirsizse otomatik refresh engellenir; yalnızca mevcut JS bağlamında. | Yeni odak |
| Optimistic Concurrency | İyimser eşzamanlılık | Yazarken sürüm çakışmasını denetler. | AuthSession version koruması mevcut; çoklu sekme yarışlarının tamamı sınanmış değildir. | Pekiştirme |

## 3. Cookie ve veri görünürlüğü

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| HttpOnly | JavaScript erişimine kapalı cookie | Cookie değerinin JavaScript tarafından okunmasını engeller. | Refresh cookie tarayıcıya aittir; auth store kontrolü cookie sırasını yönetmez. | Pekiştirme |
| Set-Cookie | Cookie yazan yanıt başlığı | Tarayıcının cookie deposunu günceller. | Geç login/logout/refresh yanıtlarının yarışları ND-017 kapsamında açıktır. | Yeni odak |
| Refresh Token Rotation | Yenileme token’ını değiştirme | Refresh işleminde önceki token yerine yenisi oluşturulur. | Hash ve AuthSession concurrency mekanizması korundu; protokol yeniden tasarlanmadı. | Pekiştirme |
| Tenant Isolation | Firma yalıtımı | Firma sınırları arasında yetkisiz veri erişimini engeller. | İstemci scope’una ek olarak backend yetkilendirme ve DB kapsamı devam eder. | Pekiştirme |
| Session Isolation | Oturum yalıtımı | Bir oturumun işlemlerini başka oturumdan ayırır. | Aynı kullanıcının logout/login geçişi de eski isteği geçersiz kılar. | Pekiştirme |

## 4. Frontend mimarisi ve cache

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| useSyncExternalStore | Harici store aboneliği | React görünümünü dış store değişimlerine bağlar. | Mevcut auth abonelikleri merkezi generation düzenlemesiyle korunur. | Pekiştirme |
| Query Key | Sorgu kimliği | Cache kaydının kimliğini ve kapsamını belirler. | Watchlist tenant/kullanıcı/rol anahtarları korunur. | Pekiştirme |
| Cache Isolation | Önbellek yalıtımı | Farklı kimliklerin verilerini ayırır. | Session-scoped sonuç kontrolü katkı sağlar; genel callback kapsamı ND-016’da açıktır. | Pekiştirme |
| Targeted Cache Invalidation | Hedefli önbellek geçersizleştirme | Yalnızca ilgili sorguları yenilemeye aday yapar. | Watchlist’in mevcut kapsamlı invalidation davranışı korunur. | Pekiştirme |
| Mutation Callback | Değişiklik işlemi geri çağrısı | Mutation sonucunda çalışan başarı/hata/sonlandırma kodudur. | Cache clear callback’i iptal etmek zorunda değildir; B3 ayrı takip edilir. | Yeni odak |
| Query Retry Policy | Sorgu yeniden deneme politikası | Hangi sorgu hatalarının kaç kez tekrarlanacağını belirler. | main.tsx retryQuery kullanır; SessionScopeError tekrar edilmez. | Yeni odak |
| State Reconciliation | Durumu yeniden uzlaştırma | Yerel durumu sunucunun doğruladığı durumla eşler. | Watchlist korumaları devam eder; sunucu işlemini geri almak değildir. | Pekiştirme |

## 5. Teknik analiz ve regresyon

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Root Cause Analysis | Kök neden analizi | Belirtiyle onu oluşturan mekanizmayı ayırır. | CI hatası savunmasız paketlerden; host/Docker audit farkının kesin alt nedeni belirsiz. | Pekiştirme |
| Test Double | Test alternatifi | Gerçek bağımlılığın kontrollü test karşılığıdır. | Fetch stub cookie veya gerçek tarayıcı davranışını kanıtlamaz. | Pekiştirme |
| Regression Test | Gerileme testi | Düzeltmeden sonra eski ve yeni davranışları sınar. | 34 yeni frontend testi, toplam 370; tekrar koşular yeni sayılmaz. | Pekiştirme |
| Assertion | Doğrulama koşulu | Testte beklenen sonucu açıkça denetler. | Sonuca ek olarak Authorization, body ve fetch çağrı sayısı kontrol edilir. | Pekiştirme |
| Evidence-based Reporting | Kanıta dayalı raporlama | İddianın hangi gözlemle desteklendiğini belirtir. | 7 tanı deneyi, 1422 otomatik kontrol ve kullanıcı manuel bildirimi ayrılır. | Pekiştirme |
| Integration Test | Entegrasyon testi | Birden fazla gerçek bileşenin birlikte davranışını sınar. | 891 API/PostgreSQL kontrolü dört DB flag’iyle çalıştı; özel cookie yarışlarıyla eş tutulmaz. | Pekiştirme |

## 6. NuGet güvenliği ve bağımlılık yönetimi

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| CVE | Yaygın güvenlik açığı kimliği | Bir güvenlik açığını ortak numarayla tanımlar. | CVE-2026-136581 ve CVE-2026-128145 düzeltmeleri ND-020 kapsamındadır. | Yeni odak |
| Security Advisory | Güvenlik bildirimi | Etkilenen ve düzeltilmiş sürümleri açıklayan kaynaktır. | GitHub Advisory ve resmî NuGet sürümleri paket seçiminde kullanıldı. | Yeni odak |
| NuGet Audit | NuGet açık taraması | Paketleri bilinen güvenlik bildirimleriyle karşılaştırır. | Direct/transitive tarama korundu; son rapor bilinen açık bildirmedi. | Yeni odak |
| Direct Dependency | Doğrudan bağımlılık | Projenin açıkça referans verdiği pakettir. | Identity.EntityFrameworkCore 10.0.16 doğrudan referanstır. | Yeni odak |
| Transitive Dependency | Dolaylı bağımlılık | Başka bir paketin getirdiği bağımlılıktır. | Bcl.Cryptography önce IdentityModel zincirinden 10.0.2 olarak geliyordu. | Yeni odak |
| Direct Dependency Override | Doğrudan sürüm önceliği | Dolaylı pakete doğrudan sürüm vererek çözümlemeyi yönlendirir. | Bcl.Cryptography 10.0.16 doğrudan seçildi; diğer üst paketler gereksiz yükseltilmedi. | Yeni odak |
| NU1902 / NU1903 | NuGet güvenlik uyarı kodları | Sırasıyla moderate ve high güvenlik bildirimlerini temsil eder. | Docker restore bu uyarılar hata sayıldığı için durdu. | Yeni odak |
| TreatWarningsAsErrors | Uyarıları hata sayma | Derleme/restore uyarılarını başarısızlık nedeni yapar. | Politika gevşetilmedi; açıklar yamalı sürümlerle giderildi. | Yeni odak |
| Patch Version | Yama sürümü | Sürüm ailesi içindeki düzeltme seviyesidir. | Identity, EF Design ve dotnet-ef 10.0.15’ten 10.0.16’ya geçti. | Pekiştirme |
| Audit Freshness | Tarama verisinin güncelliği | Bilinen açık bilgisinin hangi zamanda alındığıyla ilgilidir. | No-http-cache eski paketlerin hatasını yeniden üretti; önceki cache yanıtı bilinmiyor. | Yeni odak |

## 7. Docker, CI ve teslim

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| No-cache Build | Önbelleksiz imaj derlemesi | Docker katman cache’ini kullanmadan adımları yeniden çalıştırır. | Backend --pull --no-cache ile restore/publish yeniden doğrulandı. | Yeni odak |
| SDK | Yazılım geliştirme kiti | Derleme ve araç çalıştırma bileşenlerini sağlar. | CI/Docker 10.0.405; yerel host bakımı ND-021’e ayrıldı. | Pekiştirme |
| Runtime | Çalıştırma ortamı | Derlenmiş uygulamanın çalışması için gereken bileşenlerdir. | Docker runtime 10.0.16; NuGet audit host runtime güvenliği yerine geçmez. | Pekiştirme |
| CI | Sürekli entegrasyon | Değişikliklerin otomatik doğrulama akışıdır. | Başarısız #28 sonrasında #29 ve main #30 geçti. | Pekiştirme |
| Merge Commit | Birleştirme kaydı | Geliştirme hattını ortak geçmişe bağlar. | PR #11, 0a25558 ile main’e alındı. | Pekiştirme |
| Technical Debt | Teknik borç | İleride ele alınması gereken bakım veya tasarım yüküdür. | ND-016–019 ve ND-021 açık; önceki ND-008/circular dependency borçları korunur. | Pekiştirme |

JavaScript scope kontrolü ile HttpOnly cookie kontrolü aynı mekanizma değildir. Generation aynı kullanıcıyla yeni login’i ayırt eder; tenant/kullanıcı/rol kimliği tek başına bu geçişi ayıramaz. NuGet paket yaması, host SDK/runtime bakımı veya tüm cookie yarışlarının çözülmesi anlamına gelmez. Yeni güvenlik protokolü, migration veya çoklu sekme koordinasyonu bu günün tesliminde uygulanmadı.
