# NovaDesk

NovaSoft Teknoloji'nin çok firmalı destek ve talep yönetim ürünü. Bu repository, mevcut bir ekip ürününe katılan geliştiricinin yerel ortamda çalışabileceği başlangıç sürümüdür. Tüm örnek firma ve hesaplar sentetiktir.

## Hızlı başlangıç — Docker

Önkoşullar: çalışan Docker Desktop (Linux containers), Docker Compose v2 ve PowerShell. Komutları repository kökünde çalıştırın.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup.ps1
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 180
docker compose ps
```

`setup.ps1` mevcut `.env` dosyasını değiştirmez; ilk çalıştırmada rastgele PostgreSQL parolası ve JWT anahtarı üretir, host portlarını kontrol eder. `.env` Git tarafından dışlanır. Linux/macOS için `.env.example` dosyasını `.env` olarak kopyalayın; iki placeholder'ı rastgele değerlerle değiştirip portları kontrol edin. JWT anahtarı en az 32 byte olmalıdır.

Varsayılan adresler:

| Servis | Adres |
|---|---|
| Web uygulaması | http://localhost:5175 |
| Web API | http://localhost:5085 |
| Readiness | http://localhost:5085/health/ready |
| OpenAPI (Development) | http://localhost:5085/openapi/v1.json |

Port doluysa kurulum scripti sonraki boş portu seçer; gerçek değerleri `.env` içindeki `FRONTEND_PORT` ve `BACKEND_PORT` alanlarından okuyun. PostgreSQL varsayılan olarak host'a yayınlanmaz. Compose project adı `novadesk`, volume adı `novadesk_postgres_data` olur. Başka projelerin kaynakları kullanılmaz.

Development başlangıcında EF Core migration uygulanır ve üç firma, her firmada beş kullanıcı, üç kategori, on iki talep, yorumlar ve geçmiş oluşturulur. Seed firma bazında transaction kullanır; mevcut firmaları tekrar oluşturmaz. Volume sonraki başlatmalarda korunur.

## Geliştirme hesapları

Yalnızca yerel Development ortamı için ortak başlangıç parolası: **`NovaDesk.Demo!2026`**. `.env` içindeki `SEED_PASSWORD` ilk seed'de kullanılır; sonradan değiştirmek mevcut hesapların parolasını değiştirmez.

| Firma kodu | Firma | Admin | Support Agent | Customer |
|---|---|---|---|---|
| `atlas` | Atlas Lojistik | `admin@atlas.example` | `agent@atlas.example` | `customer@atlas.example` |
| `poyraz` | Poyraz Yazılım | `admin@poyraz.example` | `agent@poyraz.example` | `customer@poyraz.example` |
| `meridyen` | Meridyen Enerji | `admin@meridyen.example` | `agent@meridyen.example` | `customer@meridyen.example` |

Her firmada ayrıca `agent2@<firma>.example` ve `customer2@<firma>.example` bulunur. Giriş ekranında firma kodu, e-posta ve parola birlikte girilir. Örnek hesaplar gerçek kullanıcı hesabı değildir.

## Geliştirme ve doğrulama

Host üzerinde geliştirme için .NET 10 SDK ve Node.js 24 gerekir. Global araç yüklemek gerekmez; EF aracı repository manifestinden restore edilir.

```powershell
dotnet tool restore
dotnet restore NovaDesk.sln
dotnet build NovaDesk.sln --no-restore
dotnet test NovaDesk.sln --logger "trx;LogFileName=backend.trx" --results-directory TestResults
npm --prefix src/frontend ci
npm --prefix src/frontend run typecheck
npm --prefix src/frontend run lint
npm --prefix src/frontend run build
node scripts/smoke.mjs
```

Son komut çalışan Docker API'sini kullanır; sentetik bir talep ve sonradan pasifleştirilen bir test kullanıcısı ekler. Veri silmez. Sonuç `TestResults/smoke.json` dosyasına yazılır. Ayrıntılar: [kurulum](docs/development-setup.md), [test yaklaşımı](docs/testing.md).

## Ürün kapsamı

Firma ayarları, firma içi kullanıcı/rol yönetimi, Identity + JWT oturumları, talep oluşturma/düzenleme/atama, öncelik, backend doğrulamalı durum geçişleri, yeniden açma, yorum ve işlem geçmişi, dashboard, arama/filtre/sayfalama mevcuttur. Kullanıcılar, profil ve ayarlar ekranları role göre sunulur; güvenlik API'de uygulanır.

Talep akışı: `Open → InProgress → Resolved → Closed`. `Resolved → InProgress` yeniden açma akışıdır. Customer yalnızca kendi taleplerine erişir; kendi açık talebini düzenleyebilir, kapalı olmayan talebine yorum ekleyebilir ve çözülen talebini yeniden açabilir. Staff firma kapsamındaki talepleri yönetir. Çözüm için atanmış personel gerekir. Kapalı talepler değiştirilemez.

Bu sürümde firma açılışı geliştirme seed'i ile yapılır; firma yöneticisi kendi adını ve destek ayarlarını yönetir. Genel firma oluşturma/self-service kayıt veya platform yöneticisi arayüzü yoktur.

## Repository

```text
src/backend/NovaDesk.Api/   API, Identity, Tenancy, Tickets, Infrastructure/Migrations
src/frontend/              React + TypeScript uygulaması
tests/NovaDesk.Tests/      xUnit domain ve yetkilendirme testleri
scripts/                  Kurulum, yerel API çalıştırma, HTTP kabul testi
infra/                    Nginx ve isteğe bağlı yerel DB portu
docs/                     Mimari, domain, API, kurulum, test ve kod standartları
.github/                  CI workflow ve PR şablonu
compose.yaml              İzole yerel geliştirme ortamı
```

Backend ASP.NET Core/EF Core 10, Npgsql 10, PostgreSQL 17; frontend React 19, React Router 7, TanStack Query 5, TypeScript 5.9 ve Vite 7 kullanır. Kesin bağımlılıklar `.csproj`, tool manifesti ve `package-lock.json` dosyalarındadır.

## Ortamın yönetimi

```powershell
docker compose logs --tail 100 backend
docker compose stop
docker compose start
```

Komutları bu repository'de çalıştırın. Veri korumak için volume silmeyin. Bu Compose geliştirme içindir: host portları loopback'e bağlıdır, örnek hesaplar aktiftir ve OpenAPI açıktır. Production için HTTPS termination, gerçek secret yönetimi, `Production` ortamı, kontrollü origin/host ayarları ve ayrı migration dağıtım adımı gerekir. Production'da otomatik seed/migration çalışmaz, refresh cookie `Secure` olur.

Katkı süreci için [CONTRIBUTING.md](CONTRIBUTING.md), sürüm notları için [CHANGELOG.md](CHANGELOG.md), teslim doğrulaması için [docs/verification.md](docs/verification.md) dosyalarını okuyun.
