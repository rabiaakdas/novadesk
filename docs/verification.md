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

## ND-006 backend doğrulaması — 3 Aralık 2026

Bu bölüm yalnızca ND-006 yerel doğrulama turunu kapsar; yukarıdaki ilk teslim kayıtları tarihsel kayıtlardır.

| Kontrol | Gerçek sonuç |
|---|---|
| Backend restore / Release build | Başarılı; build: 0 uyarı, 0 hata |
| Backend xUnit | 52/52 başarılı; mevcut regresyon testleri dahil |
| API smoke + HISTORY_DB_CHECKS=1 | 348/348 kontrol başarılı: 241 mevcut + 107 ND-006 |
| EF Core pending model changes | Bekleyen model değişikliği yok |
| Migration | 20261203101027_DetailedTicketHistory uygulandı |
| Docker backend image build / startup | Başarılı; backend healthy |
| Liveness / database readiness | API smoke içinde başarılı |

Son tam API koşusu TestResults/smoke.json içinde 2026-12-03T10:18:19.069Z olarak kayıtlıdır. Sonuçlar yeni yerel çalıştırmaya aittir; uzak CI sonucu değildir. ND-006 için yeni xUnit testi eklenmedi; yeni kabul kontrolleri gerçek API/PostgreSQL üzerinde mevcut smoke akışına eklendi. Beklenen hata yanıtları negatif testlerin başarılı sonucudur.

İki yönlü tenant izolasyonu, kaynak/rol kısıtları, değişmeyen ve normalize edilmiş girdiler, stale Version, audit alanı sahteciliği ve başarısız işlemlerde değişmezlik doğrulandı. Commit anında kontrollü PostgreSQL hatası ticket ve history yazımlarını birlikte geri aldı. Yarışan iki yazım bir 200 ve bir 409 üretti; yalnızca kazanan değişiklik geçmişe yazıldı. Pasif eski personelin adı ve eski kayıtların nullable alanlarla okunması doğrulandı. Geçici nd006_ trigger ve function sayıları test sonunda sıfırdır.

Migration öncesinde backend durduruldu ve Git dışında .local/nd006/pre-migration.dump yedeği alındı (60.577 bayt); arşiv listesi okunabildi. Migration sonrası, yeni kabul testlerinden önce 14 uygulama tablosunun eski alanlarındaki satır sayıları ve veri özetleri birebir eşleşti. Tam yedekten geri yükleme provası yapılmadı. Yeni kolonlar nullable olup eski değerlere backfill uygulanmadı.

Docker engine başlangıçta kapalıydı ve mevcut Docker Desktop başlatıldı. Bu başlangıçtan sonra yalnızca NovaDesk backend yeniden oluşturuldu; frontend ve PostgreSQL container kimlikleri/başlama zamanları korunuyor. Üç NovaDesk servisi de healthy. Başka projelerin container, network veya volume kaynaklarına yönelik işlem yapılmadı; volume silinmedi.

Frontend dosyaları ve CI workflow'u değiştirilmedi; bu turda tarayıcı/manuel UI testi, frontend testleri ve uzak GitHub Actions çalıştırılmadı. Mevcut frontend'in kullandığı Detail biçimi API seviyesinde doğrulandı. Sentetik kabul testi kayıtları veritabanında kalır. Değişiklikler commit edilmedi; push, PR veya merge yapılmadı.

## ND-007 backend doğrulaması — 3 Aralık 2026

| Kontrol | Bu turdaki gerçek sonuç |
|---|---|
| Backend restore / Release build | Başarılı; 0 uyarı, 0 hata |
| xUnit | 61/61 başarılı: 52 mevcut + 9 yeni |
| API/PostgreSQL smoke, iki DB opt-in etkin | 484/484 başarılı: 348 mevcut + 136 ND-007 |
| EF Core pending model changes | Yok |
| Compose config / backend image build / startup | Başarılı |
| Migration | 20261203110039_TicketTagging uygulandı |
| API liveness / readiness | Smoke içinde başarılı |

Son tam API rapor zamanı: 2026-12-03T11:08:27.706Z. Kanıtlar Git dışında TestResults/backend.trx, TestResults/smoke.json ve TestResults/nd007-smoke.log içindedir. Sayımlar kontrol sayısıdır; bir kabul kontrolü birden fazla assertion içerebilir. Beklenen 400/403/404/409/413/500 yanıtları negatif testlerin başarılı sonuçlarıdır.

Gerçek PostgreSQL üzerinde composite PK/FK ve Restrict Delete, iki yönlü tenant izolasyonu, audit bağlamı, set difference sırasında korunmuş satırın xmin değeri, commit hatasında ticket/ilişki/history rollback, aynı version ile yarışan güncellemeler, duplicate ad oluşturma/düzenleme ve bağlama/silmenin iki lock sırası doğrulandı. Test bitiminde nd007_ ve nd006_ geçici trigger/function sayıları sıfırdır. 20 etiket kabulü ve 21 etiket reddi sınır testleri de başarılıdır.

Migration öncesi backend durduruldu. .local/nd007/pre-migration.dump yedeği 71.074 bayt; pg_restore --list ile okunabilirlik doğrulandı. Migration sonrası yeni testler başlamadan, eski 14 uygulama tablosunun tüm alanlarındaki satır sayıları ve hash özetleri eşleşti (history ayrıntı alanları dahil). Tam restore provası ve migration Down çalıştırılmadı. Yeni iki tablo migration sırasında boş oluşturuldu; eski veriler silinmedi.

Yalnızca backend container yeniden oluşturuldu. Frontend ve PostgreSQL kimlikleri ve başlangıç zamanları korunuyor; üç NovaDesk servisi healthy. Başka projelerin kaynaklarına yönelik işlem yapılmadı. Frontend dosyaları değişmedi. CI smoke adımına TAG_DB_CHECKS=1 eklendi; uzak GitHub Actions çalıştırılmadı. Tarayıcı testi ve frontend geliştirmesi bu kapsamda yapılmadı. Sentetik test kayıtları veritabanında bırakıldı. Commit/push/PR/merge yapılmadı.

## ND-009 backend doğrulaması — 4 Aralık 2026

- Branch: feature/nd-009-ticket-history-filtering. Commit/push yapılmadı.
- Backend restore ve Release build başarılı; build 0 uyarı, 0 hata. xUnit 120/120: mevcut 61 ve yeni HistoryQueryTests 59. Sonuç: TestResults/backend.trx (Git dışı).
- Gerçek API/PostgreSQL smoke: 631/631; mevcut 484 ve yeni ND009 147 kontrol. HISTORY_DB_CHECKS=1, TAG_DB_CHECKS=1 ve CI=true ile çalıştırıldı; atlanan grup yok. Sonuçlar TestResults/smoke.json ve TestResults/nd009-smoke.log içinde, Git dışında.
- İlk smoke denemesi yeni testin yorumlardan önceki ticket version değerini beklemesi nedeniyle başarısızdı. Yorumlar version değiştirdiğinden fixture doğrulaması güncel detay response'una düzeltildi. Yeniden çalıştırılan tam koşu başarılı; uygulama davranışı bu nedenle değiştirilmedi.
- UTC/offset dönüşümü, mikro-saniye sınırları, aynı CreatedAt için PostgreSQL Id sırası ve sayfa bütünlüğü; tüm gerçek Action/Field türleri; nullable eski kayıtlar, pasif personel, boş geçmiş ve seçenekler gerçek DB ile doğrulandı.
- Customer sahipliği, Admin/SupportAgent erişimi, Atlas/Poyraz çift yönlü izolasyon, iki endpoint'te 401/404 ve geçersiz parametrelerde 400 doğrulandı. Liste projection'ı eski detay history alanlarıyla karşılaştırıldı; mevcut detay endpoint'i değişmedi.
- Salt okuma denemeleri boyunca tüm History tablosunun fingerprint'i aynı kaldı. Yeni sentetik test kullanıcıları, talepleri ve geçmiş satırları yerel geliştirme DB'sinde kalır; önceki kullanıcı verileri silinmedi.
- EF Core has-pending-model-changes başarılı: bekleyen model değişikliği yok. Entity, snapshot, migration ve index değişikliği yok; migration uygulanmadı. Bu işte yedek geri yükleme veya yük/performance benchmark testi yapılmadı.
- Docker engine başlangıçta kapalıydı; mevcut Docker Desktop başlatıldı. Ardından yalnızca backend için `docker compose -p novadesk up -d --build --no-deps --wait backend` çalıştırıldı. Backend image build ve health başarılı. Frontend/PostgreSQL container kimlikleri ve engine açılışından sonraki StartedAt değerleri değişmedi. Üç NovaDesk servisi healthy.
- CI smoke adımı her iki DB grubunu etkinleştirir; CI ortamında eksik bayrak fail-fast kontrolü vardır. Yeni xUnit dosyası mevcut solution test adımında, yeni API dosyası smoke import/çağrısında çalışır. Bu görevde uzak GitHub Actions çalıştırılmadı.
- Frontend kaynakları/testleri değiştirilmedi veya çalıştırılmadı. Yeni UI bu aşamanın kapsamı dışındadır. Canlı eşzamanlı eklemelerde count ve sayfanın aynı snapshot garantisi bulunmaz; API dokümanında belirtilmiştir.

## ND-011 backend doğrulaması — 7 Aralık 2026

Branch: feature/nd-011-ticket-detail-optimization. Kaynak analizi: detay endpoint'i her zaman History sorguluyordu; frontend TicketHistoryPanel ayrıca sayfalı geçmiş endpoint'ini kullanıyordu. Opt-in `includeHistory=false` koşullu sorgu dalı bu tekrarı backend tarafında kaldırır; frontend henüz parametreyi göndermiyor.

| Kontrol | Sonuç |
|---|---|
| Backend restore / Release build | Başarılı; 0 uyarı, 0 hata |
| Mevcut xUnit / yeni xUnit | 120/120 + 13/13 = 133/133; 0 atlanan |
| Mevcut API/PostgreSQL / yeni kontroller | 631/631 + 66/66 = 697/697; 0 başarısız |
| Toplam backend test ve API kontrolü | 830/830; frontend testleri bu koşuya dahil değil |
| Test grupları | HISTORY_DB_CHECKS=1, TAG_DB_CHECKS=1, CI=true; SKIP yok |
| Model / migration uyumu | has-pending-model-changes: değişiklik yok |
| Docker | Yalnızca backend image build ve --no-deps yeniden oluşturma; üç servis healthy |
| Sağlık endpoint'leri | /health/live ve /health/ready: HTTP 200 |

Customer/Admin/SupportAgent üç detay modunda doğrulandı. Başka müşterinin talebi, Atlas–Poyraz iki yönlü erişim ve olmayan kayıtlarda 404; anonymous 401; geçersiz parametreler 400. Yorum ve etiket içeren fixture'da diğer bütün response alanları aynı kaldı. Eski ND-009 history filtreleme testleri dahil tüm smoke grupları geçti.

PostgreSQL SQL kanıtı: kısa History transaction kilidi altında `true` isteğinin SELECT'i pg_stat_activity'de History tablosunu hedeflerken yakalandı; `false` yanıtı aynı kilit sürerken başarıyla geldi. Kilit kaldırılınca true ve varsayılan okuma da tamamlandı. Kaynak kodundaki koşullu sorgu dalı bu pozitif kontrolle desteklendi. SQL kanıtı `TestResults/nd011-sql.json`, sonuçlar `TestResults/backend.trx`, `TestResults/smoke.json`, `TestResults/nd011-smoke.log` içindedir; Git dışında tutulurlar. EF log ayarları, schema ve kalıcı izinler değiştirilmedi.

### Gerçek ölçüm sonuçları

Aynı sentetik Atlas Customer talebi; 30 yorum ve oluşturma kaydı dahil 31 geçmiş satırı. Loopback HTTP ile backend host portuna doğrudan erişildi; frontend/Nginx, TLS veya sıkıştırılmış transfer ölçülmedi. Her varyantta 3 ısınma + 15 ölçüm; sonrası varyantlar dönüşümlü çalıştırıldı. Ölçüm fixture'ı baseline ile after arasında deep equality ile karşılaştırıldı; veri değişmedi. DB kilit testi ayrı ve sonradan çalıştı; süre ölçümlerine dahil değil.

| Ölçüm | JSON gövdesi (byte) | Geçmiş sayısı | Medyan (ms) | P95 (ms) |
|---|---:|---:|---:|---:|
| Değişiklik öncesi varsayılan | 11997 | 31 | 15,63 | 16,93 |
| Değişiklik sonrası varsayılan | 11997 | 31 | 32,77 | 41,53 |
| Değişiklik sonrası true | 11997 | 31 | 32,95 | 37,90 |
| Değişiklik sonrası false | 5480 | 0 | 27,69 | 33,00 |

Kesin gövde azalması **6517 byte (%54,32)**. Süre, istemcinin isteği başlatmasından tüm gövdeyi okumasına kadardır. 15 örnekte nearest-rank P95 en yüksek örneğe karşılık gelir. Sonrası false aynı koşudaki true'dan düşük medyana sahip olsa da önceki baseline'dan daha yavaştır. Container yeniden oluşturma, çalışma zamanı ısınması ve ortam yükü etkileri ayrıştırılmadı; bu sayılardan genel veya production gecikme kazancı sonucu çıkarılmaz. Yük/throughput testi yapılmadı.

Özetler `TestResults/nd011-baseline.json` ve `TestResults/nd011-after.json` içindedir; secret/token içermez, Git dışında kalır. Sentetik fixture'lar veritabanında bırakıldı; veri reset veya volume silme yapılmadı. Frontend ve PostgreSQL container kimlikleri/başlangıç zamanları değişmedi. Build/test başarısızlığı yaşanmadı. Uzak GitHub Actions çalıştırılmadı; mevcut workflow yeni xUnit ve smoke modülünü kapsar. Commit, push, PR veya merge yapılmadı.
