# Başlangıç sürümü teslim doğrulaması

Tarih: 1 Aralık 2026. Kapsam: mevcut başlangıç ürününün kalan teslim kontrolleri. Mimari değiştirilmedi, yeni ürün özelliği eklenmedi. Yerel geliştirme ortamı çalışır durumdadır; görsel tarayıcı kabulü aşağıdaki sınırlarla açık bırakılmıştır.

| Kontrol | Sonuç |
|---|---|
| Backend restore | Başarılı |
| Backend build | Başarılı; 0 uyarı, 0 hata |
| xUnit | 52 başarılı, 0 başarısız, 0 atlanan; önceki 43 + 9 DTO regresyon testi |
| EF migration/model uyumu | Bekleyen model değişikliği yok |
| Frontend typecheck | Başarılı |
| Frontend lint | Başarılı |
| Frontend production build | Başarılı |
| Docker Compose config | Başarılı |
| Docker servisleri | backend, frontend ve postgres healthy |
| API kabul kontrolleri | 76 başarılı, 0 başarısız |
| Tenant izolasyonu | Atlas–Poyraz çift yönlü kaynak erişimi ve farklı Customer sahipliği negatif testleri başarılı |
| HTTP sunum kontrolleri | 17 başarılı, 0 başarısız; SPA yolları, JS/CSS eşleşmesi, proxy auth, cookie bayrakları ve OpenAPI |
| Git kapsamı / doküman bağlantıları | 62 dosyada kontrol başarılı; gerçek yerel secret değerleri ve geçici çıktılar kapsam dışında |
| Görsel tarayıcı/etkileşim testi | Doğrulanmadı; manuel kontrol listesi hazır |
| GitHub Actions uzak çalışması | Çalıştırılmadı |

Bu turda test başarısızlığı oluşmadı. Önceki turda bulunan DTO attribute hedefi ve Identity kullanıcı adı sorunlarının düzeltmeleri 52 test ve gerçek API kabul akışıyla yeniden doğrulandı. Backend kodunda yeni değişiklik gerekmedi. Dokümandaki CRUD ifadesi mevcut oluşturma/okuma/güncelleme kapsamına düzeltildi; Windows script encoding standardı tamamlandı.

## Çalışan ortam

- Frontend: http://localhost:5175
- Backend: http://localhost:5085
- OpenAPI: http://localhost:5085/openapi/v1.json
- PostgreSQL host'a yayınlanmaz; Compose ağı ve `novadesk_postgres_data` volume'u kullanılır.
- InitialSchema migration ve üç firmanın seed verileri önceki Docker başlangıcında oluşturulmuştur; bu turda üç firmanın giriş/liste/kullanıcı kontrolleri tekrar geçti. Yeni veritabanı oluşturulmadı veya volume sıfırlanmadı.
- Docker image build ve container startup önceki turda başarılıydı; bu turda backend/frontend kaynak değişikliği yapılmadığı için yeniden image build yapılmadı.
- Kullanılan temel sürümler: .NET SDK 10.0.401, ASP.NET Core/EF Core 10.0.15, Npgsql 10.0.4, PostgreSQL 17, React 19, TypeScript 5.9, Vite 7.3.8, Node 24.13.1. Kesin paket sürümleri proje ve lock dosyalarındadır.

## Kanıtlar ve sınırlar

Yerel test sonuçları `TestResults/backend.trx`, `TestResults/smoke.json` ve `TestResults/delivery.json` dosyalarındadır; geçici çıktılar Git'e dahil edilmez. Kabul scripti sentetik talep ve pasifleştirilen test hesabı bırakır; veri silmez. Beklenen 400/401/403/404/409 yanıtları negatif testlerin başarılı sonucudur.

Computer Use önceki denemede mevcut tarayıcı URL'sini güvenle belirleyemediği için durduruldu. Güvenlik mekanizması aşılmadı; görsel yerleşim, responsive davranış ve tarayıcıdaki React etkileşimleri başarılı kabul edilmedi. [Manuel kontrol listesi](manual-ui-checklist.md) bu açık doğrulama adımını tanımlar. Alternatif host geliştirme akışı ve production dağıtımı bu teslim turunda çalıştırılmadı. Uzak GitHub Actions çalışması yoktur; repository oluşturulmadı ve push yapılmadı.

Proje dosyaları yalnızca NovaDesk klasöründe değiştirildi. CareerPilot AI veya diğer projelerin container, network ve volume kaynaklarına müdahale edilmedi. Yeni sistem aracı veya ücretli servis kullanılmadı.

## Git kayıtları

- `b090aac`: ilk backend/domain/auth aşaması.
- `af76591`: React çalışma alanı ve yönetim ekranları.
- `9fa4d09`: DTO validation, Identity username düzeltmeleri ve 9 regresyon testi.

- `13d2ab8`: izole Compose, kurulum, CI ve API kabul akışı.

Teslim dokümantasyonu sonraki anlamlı commit'lerde kaydedilir. Kesin son commit'ler `git log --oneline` ile; çalışma ağacı `git status --porcelain` ile kontrol edilir. Son teslim mesajı doğrulanan hash ve çalışma ağacı sonucunu içerir.
