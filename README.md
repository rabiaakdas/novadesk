# NovaDesk

NovaDesk, ASP.NET Core, React, TypeScript ve PostgreSQL ile geliştirilen bir **Multi-Tenant SaaS destek talebi yönetim platformu** ve uzun vadeli **profesyonel yazılım mühendisliği simülasyonudur**.

## Projenin ortaya çıkış hikâyesi

Bireysel projeler ve teknik eğitimler geliştirme becerileri kazandırırken, mevcut bir ürünün sorumluluğunu üstlenmek, ekip içinde iletişim kurmak ve bir şirketin iş akışına katılmak farklı deneyimler gerektirir. NovaDesk, yeni mezun bir bilgisayar mühendisinin bu süreçleri gerçekçi bir çalışma düzeni içinde deneyimleme ihtiyacından doğdu.

Çalışma yalnızca bir portföy uygulaması ortaya çıkarmayı hedeflemez. Hazır bir kod tabanına katılma, gereksinimleri anlama, teknik kararları açıklama, hata araştırma, review geri bildirimlerini değerlendirme ve yapılan işi kanıtlarıyla raporlama sürecini de görünür kılar.

## Projenin amacı

Ürün tarafında firmaların kendi kullanıcılarını ve destek taleplerini güvenli biçimde yönetebildiği bir platform geliştirilir. Öğrenme tarafında teknik bilgiyi gerçekçi problemlere uygulama, bağımsız problem çözme, teknik iletişim, test disiplini ve sürdürülebilir yazılım geliştirme alışkanlıkları kazanma amaçlanır.

Başlangıç kod tabanı yapay zekâ destekli hazırlanmıştır. Geliştirici, mevcut ürüne katılan Junior Full-Stack Developer olarak bu kodu inceler ve ilerleyen iş taleplerinde sorumluluk alır. Oryantasyon ile bağımsız geliştirme performansı ayrı değerlendirilir.

## NovaSoft Teknoloji — Şirket simülasyonu

**NovaSoft Teknoloji kurgusal bir şirkettir. Bu çalışma gerçek istihdam deneyimi değildir.** Aşağıdaki kişiler gerçek çalışanlar değil, yapay zekâ destekli mentor ve ekip etkileşimlerini yapılandıran simülasyon rolleridir.

| Simülasyon üyesi | Rol | Odak |
|---|---|---|
| Emre | Tech Lead | Teknik yönlendirme, değerlendirme ve Code Review |
| Mert | Backend Developer | API, domain ve veri erişimi |
| Elif | Frontend Developer | Arayüz ve istemci veri yönetimi |
| Zeynep | QA Engineer | Kabul kriterleri, test ve kalite |
| Burak | Product Owner | Ürün gereksinimleri ve backlog |
| Can | DevOps Engineer | Geliştirme ortamı ve dağıtım süreçleri |
| Geliştirici | Junior Full-Stack Developer | Oryantasyon, uygulamalı görevler ve teknik iletişim |

## Çalışma düzeni

Hafta içi günlük **tahmini sekiz saatlik bir mesai planı** esas alınır; bu her gün gerçekten sekiz saat çalışıldığı iddiası değildir. Görev süreleri öğrenme ihtiyacına göre esnektir.

Daily Stand-up, görev atama ve takip, teknik değerlendirme, Bug Investigation ve Debugging, kod geliştirme, Code Review, test, teknik dokümantasyon, mentor geri bildirimi ve gün sonu raporları çalışma düzeninin parçalarıdır. Yapılacak süreçler ile gerçekten tamamlanan işler günlük raporlarda ayrılır. Branch, commit, Pull Request ve Definition of Done kuralları [CONTRIBUTING.md](CONTRIBUTING.md) dosyasındadır.

## NovaDesk ürünü hakkında

Mevcut başlangıç sürümü şu özellikleri içerir:

- Firma kapsamlı kullanıcı/rol yönetimi ve firma ayarları.
- Login/logout, parola değiştirme ve iptal edilebilir oturumlar.
- Talep oluşturma, listeleme, detay, düzenleme ve destek personeli atama.
- Kategori ve öncelik seçimi; backend'de doğrulanan durum geçişleri ve yeniden açma.
- Yorumlar, talep işlem geçmişi ve temel dashboard.
- Arama, durum/öncelik filtreleri ve sayfalama; API'de kategori filtresi.
- Admin ve SupportAgent için atama filtresi: tüm atamalar, atanmamış, bana atanan veya API üzerinden seçilen personelin talepleri. Mevcut filtrelerle birlikte çalışır; Taleplerim oluşturduğunuz talepler anlamını korur.
- Alan bazlı ayrıntılı işlem geçmişi: eski/yeni değerler, Türkçe durum/öncelik gösterimi ve eski kayıtlar için fallback. Açıklama içerikleri geçmişe kopyalanmaz.
- Firma kapsamlı etiket yönetimi, Admin/SupportAgent için çoklu talep etiketi seçimi ve filtreleme; Customer için erişebildiği taleplerde salt okunur etiketler.
- Talebe özel işlem geçmişi filtreleri (işlem, alan, aktör, tarih), server-side sayfalama ve yerel takvim günü seçimi; bütün roller erişebildikleri taleplerde kullanabilir.
- Rol bazlı navigasyon, profil, Unauthorized/Not Found ve loading/empty/error durumları.

Talep yaşam döngüsü `Open → InProgress → Resolved → Closed` şeklindedir. `Resolved → InProgress` yeniden açma geçişidir. Çözüm için atanmış personel gerekir; kapalı talepler değiştirilemez. Firma oluşturma bu sürümde Development seed'i ile yapılır; self-service kayıt veya platform yöneticisi ekranı yoktur.

## Kullanıcı rolleri

| Rol | Mevcut yetkiler |
|---|---|
| Customer | Talep oluşturur; yalnızca kendi taleplerini görür. Kendi Open talebini düzenler, Closed olmayan talebine yorum ekler ve Resolved talebini yeniden açar. Talep etiketlerini okuyabilir; katalog yönetemez veya etiket filtresi kullanamaz. Personel atayamaz ve kullanıcı yönetemez. |
| Support Agent (`SupportAgent`) | Kendi firmasındaki talepleri görür; kapalı olmayanları düzenler, aktif firma personeline atar, yorum ekler ve izin verilen durum geçişlerini uygular. Etiket kataloğunu listeler, kapalı olmayan taleplerin etiketlerini ve etiket filtresini kullanır. |
| Admin | Firma kapsamındaki talep yönetimine ek olarak kullanıcı oluşturur, rol/aktiflik bilgilerini ve firma ayarlarını yönetir. Firma etiketlerini oluşturur, düzenler ve kullanılmayanları siler. Başka firmaların verilerine erişemez. |

Son aktif Admin kaldırılamaz. Kapalı olmayan atanmış talepleri bulunan personelin pasifleştirilmesi veya Customer yapılması öncesinde atamaları devredilmelidir. Ayrıntılar [domain belgesindedir](docs/domain-overview.md).

## Teknoloji yığını

| Alan | Teknolojiler ve repository'deki sürüm ailesi |
|---|---|
| Backend | C#, .NET 10, ASP.NET Core Identity 10.0.16, EF Core 10.0.16, Npgsql EF provider 10.0.4 |
| Frontend | React 19, TypeScript 5.9, Vite 7, React Router 7, TanStack Query 5, CSS, lucide-react |
| Veritabanı | PostgreSQL 17; EF Core Migrations |
| Güvenlik | ASP.NET Core Identity, JWT Bearer, RBAC ve Resource-Based Authorization |
| Test ve kalite | xUnit 2.9.3, Microsoft.NET.Test.Sdk 17.14.1, Node.js yerleşik frontend testleri, HTTP kabul scripti, TypeScript strict ve ESLint 9 |
| DevOps | Docker, Docker Compose, Nginx 1.28, Git, GitHub Actions, health checks |

Host geliştirme ortamı .NET 10 SDK ve Node.js 24 gerektirir. Önceki teslimde .NET SDK 10.0.401 ve Node.js 24.13.1 kullanıldı. Kesin bağımlılıklar [backend projesi](src/backend/NovaDesk.Api/NovaDesk.Api.csproj), [frontend manifesti](src/frontend/package.json), [package-lock.json](src/frontend/package-lock.json), [tool manifesti](.config/dotnet-tools.json) ve [Compose](compose.yaml) dosyasındadır. Docker image etiketleri ve manifest sürüm aralıkları sabit image digest'i anlamına gelmez.

## Yazılım mimarisi

Backend, tek uygulama olarak dağıtılan **Modular Monolith** yapısındadır. Identity kimlik/oturum/kullanıcı yönetimini, Tenancy firma ayarlarını, Tickets talep yaşam döngüsünü taşır. Infrastructure ortak DbContext, migration, current-user çözümleme, seed ve merkezi hata yönetimini içerir. Ek generic repository veya microservice katmanı yoktur.

React frontend, Docker ortamında Nginx üzerinden sunulur; `/api` istekleri backend'e proxy edilir. Host geliştirmede Vite proxy'si aynı API'ye bağlanır. TanStack Query server state'i, React yerel arayüz durumunu yönetir.

```mermaid
flowchart LR
    UI[React + TypeScript] --> Proxy[Nginx veya Vite proxy]
    Proxy --> API[ASP.NET Core API]
    subgraph Monolith[Modular Monolith]
        API --> Identity[Identity]
        API --> Tenancy[Tenancy]
        API --> Tickets[Tickets]
        Identity --> Infra[Infrastructure / EF Core]
        Tenancy --> Infra
        Tickets --> Infra
    end
    Infra --> DB[(PostgreSQL)]
```

Ayrıntılar: [Mimari](docs/architecture.md) · [API](docs/api-overview.md) · [Kod standartları](docs/coding-standards.md).

## Güvenlik mimarisi

| Mekanizma | Mevcut uygulama |
|---|---|
| Multi-Tenancy / Tenant Isolation | Firma claim'i doğrulanmış oturumdan alınır; istemci TenantId ve sahiplik bilgisine güvenilmez. |
| Global Query Filter | Firma kapsamlı entity okumaları DbContext'te filtrelenir; SaveChangesAsync tenant yazma sınırını denetler. |
| Composite Foreign Key | Talep/kategori/kullanıcı ve yorum/geçmiş ilişkilerinde farklı tenant'ların bağlanmasını engeller. |
| Authentication | Identity parola hash'i, parola politikası, lockout ve JWT doğrulaması kullanılır. |
| JWT / Access Token | İmzalı token 10 dakika geçerlidir; frontend belleğinde tutulur. Issuer, Audience, imza ve süre doğrulanır. |
| Refresh Token Rotation | Rastgele refresh token'ın yalnızca SHA-256 hash'i DB'de tutulur; yenilemede token değiştirilir. Session mutlak ömrü 7 gündür. |
| Security Stamp / Session Revocation | Her korumalı istekte session ve kullanıcı/firma aktifliği kontrol edilir. Logout session'ı, parola ve kullanıcı güvenlik değişiklikleri mevcut stamp'e bağlı oturumları geçersiz kılar. |
| RBAC / Resource-Based Authorization | Rol politikaları işlem yetkisini; TicketAccessHandler tenant ve talep sahipliğini denetler. UI görünürlüğü tek başına güvenlik değildir. |
| Cookie / Origin / CORS | Refresh cookie HttpOnly ve SameSite=Strict'tir; Development dışında Secure kullanılır. Auth POST Origin kontrolü ve belirli origin'lerle CORS uygulanır. |
| Rate Limiting | Auth grubunda IP/instance başına dakikada 40 istek sınırı; Identity'de beş hatalı parola sonrası 15 dakika lockout bulunur. |
| Optimistic Concurrency | Ticket ve AuthSession version alanları concurrency token'dır; eski talep version'ı 409 üretir. |
| Pessimistic Locking | Kullanıcı güncelleme transaction'ında tenant satırı `SELECT ... FOR UPDATE` ile kilitlenir; son aktif Admin kuralı korunur. |

Production TLS termination, gerçek secret yönetimi ve operasyonel yedekleme bu yerel Compose tesliminin parçası değildir. Genel CSRF token altyapısı, veritabanı Row-Level Security ve sunucu taraflı cache uygulanmış olarak sunulmaz. Teknik ayrımlar [öğrenme sözlüğünde](docs/learning/day-001-glossary.md) açıklanır.

## Proje klasör yapısı

```text
NovaDesk/
├── README.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── docs/
│   ├── workdays/day-001.md, day-002.md, day-003.md, day-004.md, day-005.md, day-006.md, day-007.md, day-008.md, day-009.md, day-010.md
│   ├── learning/day-001-glossary.md, day-002-glossary.md, day-003-glossary.md, day-004-glossary.md, day-005-glossary.md, day-006-glossary.md, day-007-glossary.md, day-008-glossary.md, day-009-glossary.md, day-010-glossary.md
│   ├── weekly/week-002.md
│   └── mimari, domain, API, kurulum ve doğrulama belgeleri
├── src/
│   ├── backend/NovaDesk.Api/
│   │   ├── Modules/Identity, Tenancy, Tickets
│   │   └── Infrastructure/Migrations
│   └── frontend/
├── tests/NovaDesk.Tests/
├── infra/
├── scripts/
├── .github/
└── compose.yaml
```

## Kurulum ve çalıştırma

Önkoşullar: çalışan Docker Desktop (Linux containers), Docker Compose v2 ve PowerShell. Komutları repository kökünde çalıştırın.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup.ps1
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 180
docker compose ps
```

`setup.ps1` mevcut `.env` dosyasını değiştirmez. İlk çalıştırmada rastgele PostgreSQL parolası ve JWT anahtarı üretir; host portlarını kontrol eder. `.env` Git dışında tutulur. Linux/macOS'ta `.env.example` dosyasını `.env` olarak kopyalayın; iki secret placeholder'ını rastgele değerlerle değiştirip portları kontrol edin. JWT anahtarı en az 32 byte olmalıdır.

Ortam alanları: `POSTGRES_PASSWORD`, `JWT_KEY`, `SEED_PASSWORD`, `FRONTEND_PORT` ve `BACKEND_PORT`. Compose bunları API'nin connection string, JWT, seed ve origin ayarlarına aktarır. `docker compose config` çıktısı secret içerebildiğinden doğrulamada `--quiet` kullanın.

| Servis | Varsayılan adres |
|---|---|
| Frontend | http://localhost:5175 |
| Backend | http://localhost:5085 |
| Readiness | http://localhost:5085/health/ready |
| OpenAPI — Development | http://localhost:5085/openapi/v1.json |

Port doluysa script sonraki boş portu seçer; gerçek değerler `.env` içindedir. PostgreSQL varsayılan olarak host'a yayınlanmaz. Compose project adı `novadesk`, volume adı `novadesk_postgres_data` olur; diğer projelerin kaynakları kullanılmaz.

Development başlangıcında migration uygulanır; üç firma, her firmada beş kullanıcı, üç kategori, on iki talep, yorumlar ve geçmiş oluşturulur. Seed firma bazında transaction kullanır, mevcut firmayı tekrar oluşturmaz. Volume yeniden başlatmalarda korunur. Host geliştirme, isteğe bağlı DB portu ve migration komutları [kurulum belgesindedir](docs/development-setup.md).

### Yalnızca geliştirme ortamına ait demo hesapları

Ortak sentetik başlangıç parolası: **`NovaDesk.Demo!2026`**. `.env` içindeki `SEED_PASSWORD` ilk seed'de kullanılır; sonradan değişmesi mevcut hesap parolalarını değiştirmez. Bunlar gerçek kullanıcı veya production erişim bilgileri değildir.

| Firma kodu | Firma | Admin | Support Agent | Customer |
|---|---|---|---|---|
| `atlas` | Atlas Lojistik | `admin@atlas.example` | `agent@atlas.example` | `customer@atlas.example` |
| `poyraz` | Poyraz Yazılım | `admin@poyraz.example` | `agent@poyraz.example` | `customer@poyraz.example` |
| `meridyen` | Meridyen Enerji | `admin@meridyen.example` | `agent@meridyen.example` | `customer@meridyen.example` |

Her firmada `agent2@<firma>.example` ve `customer2@<firma>.example` hesapları da bulunur. Girişte firma kodu, e-posta ve parola birlikte girilir.

### Ortamın yönetimi

```powershell
docker compose logs --tail 100 backend
docker compose stop
docker compose start
```

Komutları bu repository'de çalıştırın; veri korumak için volume silmeyin. Bu Compose Development içindir: host portları loopback'e bağlı, örnek hesaplar ve OpenAPI aktiftir. Production için HTTPS termination, gerçek secret yönetimi, `Production` ortamı, kontrollü origin/host ayarları ve ayrı migration dağıtım adımı gerekir. Production'da otomatik seed/migration çalışmaz; refresh cookie Secure olur.

## Test ve kalite süreçleri

```powershell
dotnet tool restore
dotnet restore NovaDesk.sln
dotnet build NovaDesk.sln --no-restore
dotnet test NovaDesk.sln --logger "trx;LogFileName=backend.trx" --results-directory TestResults
npm --prefix src/frontend ci
npm --prefix src/frontend run typecheck
npm --prefix src/frontend run lint
npm --prefix src/frontend test
npm --prefix src/frontend run build
node scripts/smoke.mjs
```

EF aracı repository manifestinden restore edilir; global araç kurulumu gerekmez. Kabul scripti çalışan Development API'sinde ND-005/006/007/009 için sentetik talep, etiket, geçmiş ve kullanıcı kayıtları oluşturur. Silme senaryoları yalnızca testin oluşturduğu etiketleri hedefler; mevcut kullanıcı verileri veya volume'lar temizlenmez. Tekrarlanan çalıştırmalar yerel liste ve dashboard sayılarını artırabilir. Sonuçlar `TestResults/` altında Git dışında tutulur.

**1 Aralık 2026 başlangıç tesliminde daha önce doğrulanan sonuçlar:** 52/52 backend testi, 76/76 API kabul kontrolü, 17/17 HTTP sunum kontrolü; frontend typecheck/lint/build başarılı ve üç Docker servisi healthy. Bunlar bu dokümantasyon güncellemesinde yeniden çalıştırılmış testler değildir. Tenant izolasyonu Atlas–Poyraz ve Customer sahipliği senaryolarıyla kontrol edilmiştir.

**2 Aralık 2026 ND-005 teslimi:** Yerelde 52/52 backend testi, 241/241 API kontrolü (165 yeni + 76 mevcut) ve 63/63 frontend testi geçti. Kullanıcı 16/16 manuel kabul testi bildirdi; bu sonuç otomatik tarayıcı doğrulaması değildir. [PR CI](https://github.com/rabiaakdas/novadesk/actions/runs/46874685257) ve [merge sonrası CI](https://github.com/rabiaakdas/novadesk/actions/runs/46875204493) durumları GitHub kayıtlarından başarılı olarak doğrulandı. Bunlar gün sonu belgelemesi sırasında yeniden çalıştırılan testler değildir. Kanıt türleri ve sınırlar [ikinci gün raporunda](docs/workdays/day-002.md) ayrılmıştır. Ayrıntılar: [test yaklaşımı](docs/testing.md), [teslim kanıtı ve sınırları](docs/verification.md), [manuel kontrol listesi](docs/manual-ui-checklist.md).

**3 Aralık 2026 gün sonu:** 61/61 backend, 484/484 API/PostgreSQL ve 208/208 frontend; toplam **753/753 otomatik test ve kontrol**. İkinci güne göre 397 yeni kontrol eklendi; tekrar koşular sayılmadı. ND-006 18/18, ND-007 28/28 ve QA-001 20/20 manuel kabul kullanıcı tarafından bildirildi. Typecheck/lint/build başarılı ve üç servis healthy olarak gün içinde doğrulandı; bu dokümantasyon turunda yeniden çalıştırılmadı. [PR #5](https://github.com/rabiaakdas/novadesk/pull/5) ve [PR #6](https://github.com/rabiaakdas/novadesk/pull/6) ile özellikler main dalına alındı; PR ve main CI başarıları GitHub kayıtlarından doğrulandı. Kanıt ayrımları, CI kapsam sınırı ve run bağlantıları [üçüncü gün raporundadır](docs/workdays/day-003.md).

**4 Aralık 2026 gün sonu:** 120/120 backend, 631/631 API/PostgreSQL ve 269/269 frontend; toplam **1020/1020 otomatik test ve kontrol**, 0 başarısız/atlanan. Önceki güne göre 267 yeni kontrol vardır. Mevcut terminal çıktıları ve sonuç dosyaları incelendi; bu dokümantasyon işinde testler yeniden çalıştırılmadı. Geliştirici ND-009 için 24/24 ve genel E2E için 20/20 manuel uygulama bildirdi. Typecheck/lint/build başarılı ve 3/3 servis healthy gün içi doğrulamalardır. [PR #7](https://github.com/rabiaakdas/novadesk/pull/7), PR ve main CI başarıları uzak kayıtlardan doğrulandı; run bağlantıları ve kanıt sınırları [dördüncü gün raporunda](docs/workdays/day-004.md). CI artık HISTORY_DB_CHECKS ve TAG_DB_CHECKS gruplarını birlikte etkinleştirir.

Güncel tam yerel PostgreSQL kabul kapsamı için dört opt-in değişkeni birlikte gerekir; standart smoke komutu bu özel kontrollerin tamamını açmaz:

```powershell
$env:HISTORY_DB_CHECKS = '1'
$env:TAG_DB_CHECKS = '1'
$env:INTERNAL_NOTES_DB_CHECKS = '1'
$env:WATCHLIST_DB_CHECKS = '1'
try { node scripts/smoke.mjs } finally { Remove-Item Env:HISTORY_DB_CHECKS, Env:TAG_DB_CHECKS, Env:INTERNAL_NOTES_DB_CHECKS, Env:WATCHLIST_DB_CHECKS }
```

QA-001'de ilk koşunun 473 sonucu, HISTORY_DB_CHECKS eksikliğiyle atlanan 11 kontrolü içermez; iki değişkenle 484 tamamlandı. Bu uygulama hatası değil, test yapılandırması eksikliğidir. Komut yalnızca izole NovaDesk Development ortamında kullanılmalıdır.

**10 Aralık 2026 gün sonu:** 161/161 backend, 891/891 API/PostgreSQL ve 370/370 frontend = **1422 otomatik kontrol**; 34 yeni frontend regresyon testi. ND-015/020 tekrar koşuları ve önceki günün ek HTTP kontrolleri yeniden sayılmadı. **8/8 manuel kabul kullanıcı bildirimidir.** Gün içi audit direct/transitive paketlerde bilinen açık bildirmedi; backend no-cache build, EF pending model changes kontrolü ve 3/3 Docker sağlığı başarılıydı. Bu belgelemede yeniden çalıştırılmadı. PR CI #28 başarısız, düzeltme sonrası #29 ve main #30 başarılı olarak GitHub kayıtlarından doğrulandı; yerel sayılar uzak CI sayımı değildir. Kanıtlar ve sınırlar [Gün 8 raporundadır](docs/workdays/day-008.md).

**11 Aralık 2026 QA-003:** 161/161 backend + 370/370 frontend + 891/891 API/PostgreSQL = **1422/1422 otomatik regresyon**; ayrıca 6/6 HTTP/proxy ve kullanıcının bildirdiği 15/15 manuel E2E ile **1443/1443 kontrol**. Başarısız/atlanan yok; yeni test eklenmedi. Release build 0 hata/0 uyarı; frontend typecheck/lint/build başarılı, EF model farkı yok, direct/transitive NuGet taraması bilinen açık bildirmedi. Dört DB flag'i etkin; 3/3 servis healthy, rebuild/restart yapılmadı. Sonuçlar gün içi QA-003 kanıtlarıdır; belgelemede testler tekrarlanmadı. [Kanıtlar ve sınırlar](docs/workdays/day-009.md).

**14 Aralık 2026 ND-016:** 161/161 backend + 402/402 frontend + 891/891 API/PostgreSQL = **1454/1454 otomatik regresyon**, 32 yeni frontend testi, 0 başarısız/atlanan. Kullanıcının bildirdiği 10/10 manuel kabul ile toplam 1464 kontrol. Gün içi typecheck/lint/build ve 3/3 healthy sonuçları korunur; belgelemede testler tekrar çalıştırılmadı. Gerçek tarayıcıda kontrollü yarış testleri yapılmadı. [Kanıtlar ve sınırlar](docs/workdays/day-010.md).

**15–16 Aralık 2026:** ND-017 için 182 backend + 438 frontend + 953 API/PostgreSQL = **1573 otomatik kontrol**, Gün 10'a göre **119 yeni** kontrol; **11 manuel kabul** kullanıcı bildirimidir. CI barrier hatası nedeniyle teslim Gün 12'ye devretti ve ND-025 ile tamamlandı. ND-018'de **24 yeni test dahil 186/186 hedefli test**, typecheck/lint/build başarılı; **6/6 manuel kabul ve frontend Docker build** kullanıcı tarafından bildirildi. Tam regresyon yerelde tekrarlanmadı; CI başarıları kullanıcı bildirimidir, ayrıntılı uzak test sayımı yapılmadı. Tekrar koşular toplamı artırmaz. [Gün 11](docs/workdays/day-011.md) · [Gün 12](docs/workdays/day-012.md).

**17 Aralık 2026 ND-026:** Kullanıcının kişisel programı nedeniyle kısaltılmış mesai yapıldı; gerçek süre tahmin edilmedi. **24 mevcut + 4 yeni = 28/28 hedefli test**, typecheck, lint ve diff kontrolleri başarılı. Gerçek tarayıcı testi, manuel test, Docker rebuild ve yerel tam regresyon yapılmadı. CI #43/#44 başarıları kullanıcı bildirimidir; kesin toplam CI test sayısı ayrıca incelenmedi. UUID desteği yoksa sekmeler arası bildirim kapanır, mevcut tek sekmeli auth akışı sürer. [Gün 13 raporu](docs/workdays/day-013.md) · [Teknik sözlük](docs/learning/day-013-glossary.md).

**18 Aralık 2026 — üçüncü hafta kapanışı:** Gün 10–13 kayıtları **179 yeni otomatik kontrol** (32 + 119 + 24 + 4) ve **27 başarılı manuel kontrolü** (10 + 11 + 6; kullanıcı bildirimleri) destekliyor; sayısal farklılık yok. Tekrar koşular yeni test sayılmadı ve kesin güncel CI toplamı türetilmedi. ND-016, ND-017, ND-025, ND-018 ve ND-026 tamamlandı; PR #12–15 merge edildi. ND-021 incelemesi tamamlandı ancak yerel bakım bekliyor. Gün 14 akşam kısaltılmış mesaiyle değerlendirmeye ayrıldı; yeni test veya kaynak kod değişikliği yapılmadı. [Haftalık özet ve Gün 14](docs/workdays/day-014.md) · [Sözlük](docs/learning/day-014-glossary.md).

**21 Aralık 2026 ND-019:** EDU-007 ardından refresh hata sınıflandırması, runtime response validation ve mevcut güvenli logout üzerinden blocked recovery tamamlandı. **190 mevcut + 52 yeni = 242/242 hedefli test**, typecheck/lint/build/diff başarılı; **6/6 manuel kabul**, Code Review ve **34,3 saniyelik frontend Docker build** kullanıcı bildirimidir. PR #16 başarılı PR CI sonrası merge edildi; **merge sonrası main CI sonucu henüz bildirilmedi**. Kesin tam regresyon toplamı türetilmedi. [Gün 15 raporu](docs/workdays/day-015.md) · [25 kavramlık sözlük](docs/learning/day-015-glossary.md).

**23–24 Aralık 2026 — Gün 17 ve 18:** ND-028 ve ND-043 tamamlandı. ND-034'ün yalnız kategori filtresi kapsamı tamamlandı; 24 Aralık kapanışında ND-044 açık ve başlanmamıştı. Gün 17'de 162 yeni otomatik test, kullanıcı bildirimiyle 9 manuel kontrol ve 1 merge; Gün 18'de 27 yeni otomatik test, kullanıcı bildirimiyle 14 manuel kontrol ve 2 merge raporlandı. Hedefli sonuçlar ND-028 için 157/157, ND-043 için önce 77/77 ardından 86/86, kategori filtresi için 120/120'dir; tam regresyon değildir. PR #17–19 yerel Git geçmişinde doğrulandı. PR CI başarıları ve ND-028 main CI başarısı kullanıcı bildirimidir; PR #18/#19 merge sonrası main CI doğrulanmadı. [Gün 17](docs/workdays/day-017.md) · [Gün 18](docs/workdays/day-018.md).

**25–28 Aralık 2026 — Gün 19 ve 20:** ND-044 geliştirmesi PR #20 ile teslim edildi; 16 yeni test ve 115/115 hedefli sonuç bildirildi. Manuel kabul/inceleme 28 Aralıkta 7/7 ile tamamlandı. ND-045 PR #21 ile tamamlandı: review düzeltmesi dahil 16 yeni test, 110/110 hedefli ve 6/6 manuel kabul. Gün 20 toplamı 13/13 manuel kontroldür. CI ayrıca doğrulanmadı; tam yerel regresyon yapılmadı. [Gün 19](docs/workdays/day-019.md) · [Gün 20](docs/workdays/day-020.md).

**Dördüncü hafta kapanışı (21–25 Aralık):** 5 çalışma günü, PR #16–20, 257 yeni otomatik test ve kullanıcı bildirimiyle 29 manuel kabul. ND-044’ün Gün 20 manuel testleri haftaya dahil değildir. Master Backlog ve yol haritası oluşturuldu. Beşinci hafta 28 Aralıkta başladı; ND-057 ve ayrı QA çalışması sonraki güne bırakıldı. Önceki açık güvenlik ve teknik borçlar korunur.

**29 Aralık 2026 — Gün 21:** EDU-013 ardından ND-057 / AUD5-001 tamamlandı. Hesaplar korunarak beş Dashboard metni düzeltildi. 48 mevcut + 6 yeni = **54/54 hedefli test**, typecheck/lint/build/diff başarılı; code review ve üç rol/mobil görünüm dahil **4/4 manuel kabul** kullanıcı bildirimidir. 13cb6b7 geliştirme ve 9579996 merge commit’iyle PR #22 yerel main geçmişinde doğrulandı; CI ayrıca doğrulanmadı. [Gün 21](docs/workdays/day-021.md) · [15 kavramlık sözlük](docs/learning/day-021-glossary.md).

**30 Aralık 2026 — Gün 22:** EDU-014 ve ND-030 / AUD1-003 tamamlandı. Gerçek PostgreSQL yarışında 201 + 500 hatası yeniden üretildi; dar constraint eşlemesiyle 201 + 409 doğrulandı. **8 yeni backend testi + 16 API kontrolü = 24 yeni otomatik kontrol**; 165/165 hedefli backend, 16/16 API/PostgreSQL ve kullanıcı doğrulamasıyla 4/4 manuel kabul başarılı. Release build 0 hata/0 uyarı. Cleanup dayanıklılığı ve CI entegrasyonu eklendi; tekrar koşular yeni test sayılmadı. PR #23, 47c2eb1 → 6c7b047 yerel Git geçmişinde görüldü. Uzak CI, cleanup hata enjeksiyonu ve tam yerel regresyon doğrulanmadı. [Gün 22](docs/workdays/day-022.md) · [Teknik sözlük](docs/learning/day-022-glossary.md).

## Günlük gelişim takibi

| Gün | Tarih | Konu | Durum | Günlük rapor | Teknik sözlük |
|---|---|---|---|---|---|
| 001 | 01.12.2026 | Şirket ve proje oryantasyonu | Tamamlandı | [Day 001 raporu](docs/workdays/day-001.md) | [Day 001 sözlüğü](docs/learning/day-001-glossary.md) |
| 002 | 02.12.2026 | Teknik değerlendirme, hata analizi, CI ve atama filtreleme | Tamamlandı | [Day 002 raporu](docs/workdays/day-002.md) | [Day 002 sözlüğü](docs/learning/day-002-glossary.md) |
| 003 | 03.12.2026 | Teknik pekiştirme, ayrıntılı geçmiş, etiketleme ve genel regresyon | Tamamlandı | [Day 003 raporu](docs/workdays/day-003.md) | [Day 003 sözlüğü](docs/learning/day-003-glossary.md) |
| 004 | 04.12.2026 | Teknik pekiştirme, problem analizi, bağımlılık incelemesi, geçmiş filtreleme ve regresyon | Tamamlandı | [Day 004 raporu](docs/workdays/day-004.md) | [Day 004 sözlüğü](docs/learning/day-004-glossary.md) |
| 005 | 07.12.2026 | Teknik borç değerlendirmesi, detay API optimizasyonu ve teslim | Tamamlandı | [Day 005 raporu](docs/workdays/day-005.md) | [Day 005 sözlüğü](docs/learning/day-005-glossary.md) |
| 006 | 08.12.2026 | ND-012 özel notlar, güvenlik, backend/frontend ve teslim | Tamamlandı | [Day 006 raporu](docs/workdays/day-006.md) | [Day 006 sözlüğü](docs/learning/day-006-glossary.md) |
| 007 | 09.12.2026 | ND-013 kişisel takip sistemi, oturum izolasyonu ve teslim | Tamamlandı | [Day 007 raporu](docs/workdays/day-007.md) | [Day 007 sözlüğü](docs/learning/day-007-glossary.md) |
| 008 | 10.12.2026 | Authentication eğitimi ve concurrency analizi, session-scoped API, NuGet güvenlik düzeltmesi | Tamamlandı | [Day 008 raporu](docs/workdays/day-008.md) | [Day 008 sözlüğü](docs/learning/day-008-glossary.md) |
| 009 | 11.12.2026 | QA-003 genel regresyon, manuel E2E ve ikinci hafta kapanışı | Tamamlandı | [Day 009 raporu](docs/workdays/day-009.md) | [Day 009 sözlüğü](docs/learning/day-009-glossary.md) |
| 010 | 14.12.2026 | Üçüncü hafta başlangıcı, ND-021 güvenlik analizi ve ND-016 mutation izolasyonu | Tamamlandı | [Day 010 raporu](docs/workdays/day-010.md) | [Day 010 sözlüğü](docs/learning/day-010-glossary.md) |
| 011 | 15.12.2026 | EDU-005, ND-017 backend/frontend auth güvenliği | Geliştirme tamamlandı; teslim Gün 12'ye devretti | [Day 011 raporu](docs/workdays/day-011.md) | [Day 011 sözlüğü](docs/learning/day-011-glossary.md) |
| 012 | 16.12.2026 | ND-025 CI düzeltmesi, ND-017 teslimi, EDU-006 ve ND-018 | Tamamlandı | [Day 012 raporu](docs/workdays/day-012.md) | [Day 012 sözlüğü](docs/learning/day-012-glossary.md) |
| 013 | 17.12.2026 | Kısaltılmış mesai, tarayıcı uyumluluğu eğitimi ve ND-026 | Tamamlandı; ND-019 sonraki güne devretti | [Day 013 raporu](docs/workdays/day-013.md) | [Day 013 sözlüğü](docs/learning/day-013-glossary.md) |
| 014 | 18.12.2026 | Kısaltılmış akşam mesaisi, haftalık teknik değerlendirme ve üçüncü hafta kapanışı | Tamamlandı; ND-019 gelecek haftaya devretti | [Day 014 raporu](docs/workdays/day-014.md) | [Day 014 sözlüğü](docs/learning/day-014-glossary.md) |
| 015 | 21.12.2026 | EDU-007, ND-019 refresh hata dayanıklılığı ve güvenli recovery | Tamamlandı | [Day 015 raporu](docs/workdays/day-015.md) | [Day 015 sözlüğü](docs/learning/day-015-glossary.md) |
| 016 | 22.12.2026 | AUDIT-001–005 ve PLAN-001; teknik denetimler ve geliştirme planlaması | Tamamlandı | [Day 016 raporu](docs/workdays/day-016.md) | [Day 016 sözlüğü](docs/learning/day-016-glossary.md) |
| 017 | 23.12.2026 | ND-028 teslimi ve ertesi güne devreden ND-043 taslak izolasyonu | Gün tamamlandı; ND-043 devretti | [Day 017 raporu](docs/workdays/day-017.md) | [Day 017 sözlüğü](docs/learning/day-017-glossary.md) |
| 018 | 24.12.2026 | ND-043 teslimi ve ND-034 kategori filtresi alt kapsamı | Gün tamamlandı; ND-034 kalan kapsam açık | [Day 018 raporu](docs/workdays/day-018.md) | [Day 018 sözlüğü](docs/learning/day-018-glossary.md) |
| 019 | 25.12.2026 | EDU-011, ND-044 geliştirmesi ve dördüncü hafta kapanışı | Manuel kabul/inceleme Gün 20’ye devretti | [Day 019 raporu](docs/workdays/day-019.md) | [Day 019 sözlüğü](docs/learning/day-019-glossary.md) |
| 020 | 28.12.2026 | ND-044 kabulü, EDU-012 ve ND-045 teslimi | Tamamlandı; ND-057 ve ayrı QA ertelendi | [Day 020 raporu](docs/workdays/day-020.md) | [Day 020 sözlüğü](docs/learning/day-020-glossary.md) |
| 021 | 29.12.2026 | EDU-013 ve ND-057 Dashboard metrik/etiket tutarlılığı | Tamamlandı; PR #22 merge doğrulandı | [Day 021 raporu](docs/workdays/day-021.md) | [Day 021 sözlüğü](docs/learning/day-021-glossary.md) |
| 022 | 30.12.2026 | EDU-014 ve ND-030 eşzamanlı duplicate kullanıcı hata sözleşmesi | Tamamlandı; PR #23 | [Day 022 raporu](docs/workdays/day-022.md) | [Day 022 sözlüğü](docs/learning/day-022-glossary.md) |

Birinci günden ertelenen ONB-005 ikinci gün ele alındı; soru bazlı sonuçlar ve bağımsız kodlama performansı hakkında doğrulanmamış başarı iddiası yapılmaz. ND-001, ND-002, ND-004 ve ND-005 main'e merge edildi; ND-003 aynı commit üzerinde başarılı CI yeniden çalıştırmasıyla sonuçlandı. Üçüncü gün Daily Stand-up, EDU-001, ND-006, ND-007, QA-001, REV-001 ve EOD-003 tamamlandı; toplam 480 dakika tahmini simülasyon planıdır, ölçülmüş süre değildir. Sonraki günler tamamlandıkça `docs/workdays/day-NNN.md` ve `docs/learning/day-NNN-glossary.md` belgeleriyle yeni satırlar eklenecektir.

Dördüncü gün Stand-up, EDU-002, EDU-003, ND-008 incelemesi, ND-009, QA-002, REV-002 ve EOD-004 tamamlandı; **ilk çalışma haftası sona erdi**. 480 dakika planlanan süredir, ölçülmüş çalışma zamanı değildir. Bağımsız teknik yeterlilik ölçümü yapılmadı.

İkinci hafta başladı ve beşinci iş günü tamamlandı. Günlük 8 saatlik tahmini plan korunurken görev yoğunluğu azaltıldı. ND-010 değerlendirmesi ve ND-011 teslimi [beşinci gün raporunda](docs/workdays/day-005.md), kavramlar [teknik sözlükte](docs/learning/day-005-glossary.md) kayıtlıdır. Planlanan 480 dakika gerçek süre ölçümü değildir.

Altıncı iş günü tamamlandı. Başlangıçta iki güne planlanan ND-012, kullanıcı kararıyla aynı gün tamamlandı. Yalnızca Admin/SupportAgent erişimine açık özel notlar, müşteri görünür verileri değiştirmeden ayrı panel ve endpoint'lerde yönetilir. Yerel 145 backend + 771 API/PostgreSQL + 300 frontend = **1.216 regresyon kontrolü**; **110 yeni** kontrol, ayrıca **36 proxy HTTP** ile **1.252 otomatik** kontrol vardır. Kullanıcının bildirdiği **13/13 manuel** kabul dahil toplam **1.265** olur; sayılar code coverage değildir. PR/main CI başarıları uzak kayıtlardan ayrıca doğrulandı. Gerçek çalışma süresi üretilmedi; ayrıntılar [altıncı gün raporunda](docs/workdays/day-006.md) ve [sözlükte](docs/learning/day-006-glossary.md).

Yedinci iş günü tamamlandı. Başlangıçta backend için planlanan ND-013, kullanıcı isteğiyle frontend dahil aynı gün teslim edildi. Admin/SupportAgent kişisel takip listesi, idempotent takip işlemleri ve oturum kapsamlı cache korumaları eklendi. **8 saat planlanan mesaidir**, gerçek süre ölçümü değildir. Yerel 161 backend + 891 API/PostgreSQL + 336 frontend = **1.388 regresyon kontrolü** (172 yeni); 51 proxy HTTP ve kullanıcının doğruladığı 14 manuel kontrol ile toplam **1.453** başarılı kontroldür. Tekrar koşular sayılmadı; toplam benzersiz kapsam veya code coverage değildir. Main CI #26 başarısı ayrıca doğrulandı. Ayrıntılar [Gün 7 raporunda](docs/workdays/day-007.md), kavramlar [teknik sözlükte](docs/learning/day-007-glossary.md).

Sekizinci iş günü tamamlandı. EDU-004 ve ND-014 analizi ardından ND-015 ile merkezi Session Generation, güvenli API retry ve generation kapsamlı Single Flight uygulandı. Plan dışı ND-020, ilk PR CI kontrolünü durduran NuGet açıklarını yamalı sürümlerle giderdi; audit ve TreatWarningsAsErrors korundu. **8 saat planlanan süredir**, ölçülmüş çalışma zamanı değildir. Fail-closed yalnızca mevcut JavaScript bağlamını korur; cookie ve çoklu sekme yarışlarının tamamı çözülmedi. Ayrıntılar [Gün 8 raporunda](docs/workdays/day-008.md), kavramlar [sözlükte](docs/learning/day-008-glossary.md).

Dokuzuncu iş günü ve **ikinci çalışma haftası tamamlandı**. [Hafta 002 raporu](docs/weekly/week-002.md), 7–11 Aralık döneminin teslimlerini, test gelişimini, kişisel değerlendirmeyi ve üçüncü hafta taslağını içerir. Beş gün için **40 saat planlandı**, gerçek süre ölçülmedi. Day 004 referansına göre otomatik regresyon sayısı 402 (%39,4) arttı; haftalık manuel uygulama 60/60 kullanıcı bildirimidir. Tekrar koşular yeni test, bu oran code coverage artışı değildir. Haftalık belgeler `docs/weekly/week-NNN.md` altında sürdürülecektir.

Üçüncü hafta başladı ve **onuncu iş günü tamamlandı**. Başlangıçta azaltılan iş yükü normal çalışma planına döndürüldü; 8 saat planlanan mesaidir, gerçek süre üretilmedi. ND-016 PR #12 ile tamamlandı; ND-021 güvenlik analizi tamamlandı ancak yerel SDK/runtime bakımı uygulanmadı. [Gün 10 raporu](docs/workdays/day-010.md) ve [teknik sözlük](docs/learning/day-010-glossary.md) kanıtları ve sınırları içerir.

On altıncı iş günü tamamlandı. Beş salt okunur denetimde 58 inceleme maddesi ele alındı; PLAN-001 ile 55 benzersiz görev ve sekiz roadmap paketi oluşturuldu. Production kabul kapıları belirlendi, karşılanmış sayılmadı. PLAN-001 sırasında 218 yerel bağlantı/anchor kontrolü başarılıydı; uygulama testi, build, Docker veya DB işlemi yapılmadı. [Gün 16 raporu](docs/workdays/day-016.md) ve [teknik sözlük](docs/learning/day-016-glossary.md) kanıt sınırlarını açıklar.

## Planlama ve teknik denetimler

PLAN-001, bu oturumdaki beş denetimin 58 inceleme maddesini 55 benzersiz görev altında izlenebilir hale getirir. Tamamlanmış görevler yeniden açılmaz; ürün adayları onaylanmış müşteri gereksinimi değildir. Paketler katı sıralı sprintler veya teslim tarihi taahhüdü değildir.

- [Master Backlog](docs/planning/master-backlog.md): kalıcı görev kimlikleri, kabul kriterleri, bağımlılıklar ve kaba iş yükleri.
- [Development Roadmap](docs/planning/development-roadmap.md): sekiz çalışma paketi ve production öncesi kabul kapıları.
- [Audit Summary](docs/audits/audit-summary.md): beş denetimin özeti, 58 audit ID'sinin görev eşlemesi ve doğrulama sınırları.

## Ürün backlog'u ve tamamlanan işler

| Kimlik | Problem | Durum |
|---|---|---|
| ND-001 | Customer navigasyonundaki tekrarlanan menü. | Tamamlandı — [PR #1](https://github.com/rabiaakdas/novadesk/pull/1) |
| ND-002 | İşlem geçmişi durumlarının Türkçeleştirilmesi. | Tamamlandı — [PR #2](https://github.com/rabiaakdas/novadesk/pull/2) |
| ND-003 | CI bağlantı zaman aşımı. | Yeniden çalıştırma başarılı; ayrı kod değişikliği yok. |
| ND-004 | GitHub Actions bağımlılık güncellemesi. | Tamamlandı — [PR #3](https://github.com/rabiaakdas/novadesk/pull/3) |
| ND-005 | Backend ve frontend gelişmiş atama filtreleri. | Tamamlandı — [PR #4](https://github.com/rabiaakdas/novadesk/pull/4) |
| ND-006 | Ayrıntılı talep geçmişi, backend ve frontend. | Tamamlandı — [PR #5](https://github.com/rabiaakdas/novadesk/pull/5) |
| ND-007 | Tenant kapsamlı etiketleme, yönetim ve filtreleme. | Tamamlandı — [PR #6](https://github.com/rabiaakdas/novadesk/pull/6) |
| ND-008 | Frontend bağımlılık incelemesi. | İnceleme tamamlandı; sürümler korundu, kod/commit/PR yok. Docker uyarıları takipte. |
| ND-009 | İşlem geçmişi filtreleme ve sayfalama. | Tamamlandı — [PR #7](https://github.com/rabiaakdas/novadesk/pull/7) |
| ND-010 | Teknik borç değerlendirmesi. | Değerlendirme tamamlandı; açık borçlar korunur. [Gün 5](docs/workdays/day-005.md) |
| ND-011 | Ticket Detail API Optimization ve frontend entegrasyonu. | Tamamlandı — [PR #8](https://github.com/rabiaakdas/novadesk/pull/8) |
| ND-012 | Destek ekibine özel talep notları; backend ve frontend. | Tamamlandı — [PR #9](https://github.com/rabiaakdas/novadesk/pull/9) |
| ND-013 | Kişisel talep takip sistemi; backend ve frontend. | Tamamlandı — [PR #10](https://github.com/rabiaakdas/novadesk/pull/10) |
| ND-014 | Authentication concurrency teknik analizi. | Tamamlandı — B1–B4 ile R1–R4 ayrımı [Gün 8 raporunda](docs/workdays/day-008.md); analiz tüm risklerin çözümü değildir. |
| ND-015 | Merkezi session scope ve güvenli API retry; B1/B2. | Tamamlandı — [PR #11](https://github.com/rabiaakdas/novadesk/pull/11) |
| ND-016 | Mutation callback ve cache izolasyonu. | Tamamlandı — [PR #12](https://github.com/rabiaakdas/novadesk/pull/12); dokuz mutation korundu. |
| ND-017 | Atomik session revocation ve auth transition koordinasyonu. | Tamamlandı — [PR #13](https://github.com/rabiaakdas/novadesk/pull/13); kontrollü tarayıcı cookie yarışları açık. |
| ND-018 | BroadcastChannel ile sekmeler arası session invalidation. | Tamamlandı — [PR #14](https://github.com/rabiaakdas/novadesk/pull/14); refresh koordinasyonu ve kalıcı recovery kapsam dışı. |
| ND-019 | Refresh hata yönetimi ve dayanıklılık. | Tamamlandı — [PR #16](https://github.com/rabiaakdas/novadesk/pull/16); kalıcı recovery ve kalan doğrulama sınırları [Gün 15](docs/workdays/day-015.md) kaydında. |
| ND-020 | NuGet güvenlik açıklarının yamalanması. | Tamamlandı — [PR #11](https://github.com/rabiaakdas/novadesk/pull/11); uyarı bastırılmadı. |
| ND-021 | Yerel .NET SDK/runtime güvenlik bakımı. | Analiz tamamlandı; kurulum/güncelleme uygulanmadı, bakım açık. [Gün 10](docs/workdays/day-010.md) |
| ND-025 | Auth concurrency CI barrier blokajı. | Tamamlandı — asenkron polling; [Gün 12](docs/workdays/day-012.md). |
| ND-026 | UUID desteği bulunmadığında BroadcastChannel başlatma hatasının izolasyonu. | Tamamlandı — [PR #15](https://github.com/rabiaakdas/novadesk/pull/15); [Gün 13](docs/workdays/day-013.md). |
| ND-028 | Normalize edilmiş girdi doğrulaması ve ilgili DTO mesajlarının Türkçeleştirilmesi. | Tamamlandı — [PR #17](https://github.com/rabiaakdas/novadesk/pull/17). |
| ND-030 | Eşzamanlı duplicate kullanıcı hata sözleşmesi. | Tamamlandı — [PR #23](https://github.com/rabiaakdas/novadesk/pull/23); [Gün 22](docs/workdays/day-022.md). Uzak CI doğrulanmadı. |
| ND-034 | Talep bulunabilirliği ve sorgu deneyimi. | Kategori filtresi tamamlandı — [PR #19](https://github.com/rabiaakdas/novadesk/pull/19); kalan kapsam açık. |
| ND-043 | Talep detay taslaklarının izolasyonu. | Tamamlandı — [PR #18](https://github.com/rabiaakdas/novadesk/pull/18). |
| ND-044 | Pasif atanmış personelin doğru gösterimi. | Tamamlandı — PR #20; [Gün 19](docs/workdays/day-019.md) geliştirme, [Gün 20](docs/workdays/day-020.md) kabul. |
| ND-045 | Talep detayındaki yardımcı sorguların izolasyonu. | Tamamlandı — PR #21; [Gün 20](docs/workdays/day-020.md). |
| ND-057 | Dashboard metrik ifadelerinin doğruluğu. | Tamamlandı — [PR #22](https://github.com/rabiaakdas/novadesk/pull/22); [Gün 21](docs/workdays/day-021.md). CI ayrıca doğrulanmadı. |
| EDU-005 | Session revocation, rotation ve auth transition. | Tamamlandı — [Gün 11](docs/workdays/day-011.md). |
| EDU-006 | Cross-Tab Session Management ve ortak cookie alanı. | Tamamlandı — [Gün 12](docs/workdays/day-012.md). |
| EDU-004 | Authentication, session ve cache eğitimi. | Tamamlandı — [Gün 8](docs/workdays/day-008.md); bağımsız yeterlilik ölçümü değildir. |
| QA-003 | Haftalık genel regresyon. | Tamamlandı — [Gün 9](docs/workdays/day-009.md); açık riskler kapanmadı. |

Açık bakım ve doğrulama sınırları: frontend bileşen bağımlılıklarının azaltılması, etiket adı güncellemesindeki Last Write Wins davranışı, yapılmamış tam yedek geri yükleme provası ve doğrulanmamış ekran okuyucu testleri. Sentetik kayıtlar yerel veritabanında kalır; gerçek production deployment yapılmadı. Ayrıntılar [üçüncü gün raporunda](docs/workdays/day-003.md).

Dördüncü günün ek sınırları: eski detay endpoint'inin tüm geçmişi döndürmesi, count/sayfa için ortak snapshot garantisi bulunmaması, büyük veri kümelerinde offset pagination performansı, frontend circular dependency riski ve Docker bağımlılık uyarıları. Yük testi yapılmadı; test sayısı tek başına kalite veya kapsam ölçüsü değildir. Ayrıntılar [dördüncü gün raporunda](docs/workdays/day-004.md).

ND-011 ile detay ekranı `includeHistory=false` kullanır; varsayılan API geçmişi korur. Bu nedenle dördüncü günde kaydedilen tekrar aktarım sorunu bu ekran için giderildi. [PR #8](https://github.com/rabiaakdas/novadesk/pull/8) main dalına alındı. Yerel sonuçlar 133 backend + 697 API/PostgreSQL + 276 frontend = **1.106 regresyon kontrolü**, önceki güne göre **86 yeni**; ayrıca **16 HTTP** ve geliştiricinin bildirdiği **10 manuel** kontrol ile toplam **1.132** başarılı kontroldür. PR/main CI başarıları ayrıca doğrulandı; yerel sayılar uzak CI sayımı değildir. Ölçülen JSON gövdesi %54,32 küçüldü; genel hızlanma veya production kazancı iddia edilmez. Docker uyarıları ND-008 takibinde, sentetik veriler yerel DB'dedir. Bu belgelemede testler yeniden çalıştırılmadı.

## Gelecek geliştirmeler

Dördüncü hafta başladı ve on beşinci iş günü tamamlandı. Üçüncü haftadan devreden ND-019, PR #16 ile teslim edildi; merge sonrası main CI sonucu henüz bildirilmedi. Kalıcı recovery, refresh timeout, gerçek tarayıcı cookie yarışları, sekmeler arası refresh koordinasyonu ve katı takvim tarihi doğrulaması açıktır. Logout reddedildiğinde blocked state korunur. ND-021 yerel SDK/runtime bakımı, auth transition timeout ve önceki güvenlik/teknik borçlar açık kalır. Sonraki işlere kesin teslim tarihi atanmadı. Güncel durum [Gün 15 raporunda](docs/workdays/day-015.md), önceki haftanın özeti [Gün 14 raporundadır](docs/workdays/day-014.md).

Ürün ilerleyen iş günlerinde gereksinimler, backlog görevleri, testler ve mentor değerlendirmeleri doğrultusunda geliştirilecektir. Bağımsız teknik değerlendirme, uygulamalı geliştirme ve teknik iletişim çalışmaları bu sürecin parçasıdır. Henüz kesinleşmeyen özellikler için teslim tarihi veya kapsam taahhüdü verilmez; açık maddelerin çözümleri bu belgede hazırlanmaz.

## Proje hakkında açıklama

NovaDesk bireysel öğrenme ve mesleki gelişim amacıyla yürütülür. Yapay zekâ destekli geliştirme, mentorluk ve simüle ekip rolleri şeffaf biçimde kullanılır. Raporlar gerçek çalışma iddialarını, kullanıcı tarafından aktarılan gözlemleri, planları ve araçlarla doğrulanmış teknik sonuçları birbirinden ayırır. NovaSoft ve ekip kurgusaldır; repository gerçek bir işveren referansı veya istihdam kaydı değildir.

[Katkı süreci](CONTRIBUTING.md) · [Değişiklik günlüğü](CHANGELOG.md) · [Mimari](docs/architecture.md) · [API](docs/api-overview.md)
