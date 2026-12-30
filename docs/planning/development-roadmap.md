# Development Roadmap — PLAN-001

Tarih: 22 Aralık 2026. [Master backlog](master-backlog.md) 55 görev kartını, [audit özeti](../audits/audit-summary.md) 58 inceleme maddesinin kanıt ve eşlemesini içerir.

## Planlama ilkeleri

Bu sekiz paket katı sıralı sprintler değildir. Bağımlılık, risk, öğrenme hedefi ve ekip kapasitesi gözetilerek farklı paketlerden işler aynı hafta seçilebilir. Takvim, sprint süresi veya teslim tarihi taahhüdü verilmemiştir.

Önce doğrulanmış kullanıcı hataları ve güvenlik/veri bütünlüğü risklerinin doğrulanması; ardından onaylı ürün değeri ve production hedefleri ele alınır. Her risk için çözümden önce kontrollü kanıt, her özellik için kullanıcı ihtiyacı ve kabul kriteri gerekir.

AUDIT-005 Must Have/Should Have/Could Have/Won't Have Now sınıfları ürün önerisidir; onaylanmış müşteri gereksinimi değildir. Must Have, bugün hemen implemente etme yetkisi anlamına gelmez. SLA sözleşmesi gibi yeni bir koşul önceliği değiştirebilir.

Kartlardaki tasarım eşgüdümü ilişkileri bitiş bağımlılığı değildir. Örneğin ND-022/023 ortak auth sınırını, ND-049/056 production topolojisi ve operasyon sözleşmesini birlikte netleştirir; birbirini bekleyen döngü oluşturulmaz. Uygulama alt işleri bu kararların ardından ayrıştırılır.

Tahminler kaba kişi-gündür; öğrenme süresi, review kapasitesi ve dış servis kararları ayrıca planlanır. Paylaşılan kapsamlar toplanarak toplam proje süresi çıkarılmaz.

## 23–30 Aralık 2026 ilerleme kaydı

| Görev | İlerleme | Kalan kapsam / kanıt |
|---|---|---|
| ND-028 | Tamamlandı; PR #17 | [Gün 17](../workdays/day-017.md): normalize doğrulama ve Türkçe mesajlar |
| ND-030 | Tamamlandı; PR #23 | [Gün 22](../workdays/day-022.md): constraint-specific 409, deterministik PG yarışı ve cleanup/CI entegrasyonu; uzak CI doğrulanmadı |
| ND-043 | 17. günden devretti; 24 Aralık'ta tamamlandı, PR #18 | [Gün 18](../workdays/day-018.md): taslak/version izolasyonu ve izin kaybı düzeltmesi |
| ND-034 | Yalnız kategori filtresi tamamlandı; PR #19 | Arama/debounce, ayrı ürün onayı gerektiren gelişmiş kapsam ve performans değerlendirmesi açık |
| ND-044 | Tamamlandı; PR #20 | [Gün 19](../workdays/day-019.md) geliştirme; [Gün 20](../workdays/day-020.md) manuel kabul ve inceleme |
| ND-045 | Tamamlandı; PR #21 | [Gün 20](../workdays/day-020.md): yardımcı sorgu izolasyonu ve duplicate option düzeltmesi |
| ND-057 | Tamamlandı; PR #22, main merge doğrulandı | [Gün 21](../workdays/day-021.md): beş metin, 54/54 hedefli test ve kullanıcı bildirimiyle 4/4 manuel kabul; CI ayrıca doğrulanmadı |

ND-044/045 için CI ayrıca doğrulanmadı; hedefli testler ve kullanıcı bildirimiyle manuel kabul kaydedildi. Diğer görevlerin durumları ve production kabul kapıları değişmedi. Hedefli testler tam regresyon olarak sayılmadı. PR #18/#19 için main CI sonucu doğrulanmadı; PR CI başarıları kullanıcı bildirimidir.

## 1. Stabilizasyon ve hata düzeltmeleri

Görevler: ND-028, ND-030, ND-040, ND-043, ND-044, ND-046, ND-057.

- Normalize girdi sınırları ve beklenen hata response'larını düzelt.
- Login runtime validation ile mevcut ND-019 sözleşmesini tutarlı hale getir.
- Talep taslağı, pasif atanan kişi ve geçersiz sayfa davranışlarını düzelt.
- Dashboard'un metrik açıklamasını mevcut hesaplamayla uyumlu yap; yeni metrik üretme.

Çıkış ölçütü: her hata için ilgili regresyon ve mevcut sözleşme/rol davranışının korunduğuna dair kanıt. Potansiyel duplicate yarışında önce kontrollü yeniden üretim.

## 2. Veri bütünlüğü ve güvenlik

Görevler: ND-021, ND-022, ND-023, ND-027, ND-029, ND-031, ND-032, ND-036, ND-039, ND-041, ND-042.

- Atama/pasifleştirme, kayıt guard'ları, post-commit response ve LWW politikalarını netleştir.
- Timeout, kalıcı recovery ve cross-tab refresh koordinasyonunu ayrı teslimler olarak tasarla.
- Proxy güven sınırı, lockout sonuçları ve güvenlik olay kayıtlarını ele al.
- Yerel SDK bakımı önceki analizin devamıdır; kurulum ayrıca onaylanır.

Çıkış ölçütü: tenant/rol/operation sınırlarında negatif testler; deterministik concurrency kanıtı; credential sızıntısı yok; audit/Origin/rate limit kontrolleri gevşetilmez.

ND-024 test planı auth işlerinden önce tasarlanabilir. ND-042'nin kayıt çekirdeği güvenlik işidir; yönetim ekranı ayrıca ürün onayı bekler.

## 3. Mimari ve kod kalitesi

Görevler: ND-035, ND-038, ND-048.

- İptal aktarımını kontrollü genişlet.
- Circular dependency ve küçük sorumluluk/DTO/tip problemlerini parçalı düzelt.
- Etiket invalidation'ını işlem etkisine göre daralt.

Çıkış ölçütü: davranış değişikliği olmadan daha açık bağımlılıklar; mevcut session/mutation korumaları ve API sözleşmeleri korunur. Generic repository, yeni state kütüphanesi veya geniş yeniden yazım gerekmez.

## 4. Temel ürün genişletmeleri

Görevler: ND-058, ND-059, ND-060, ND-061, ND-062, ND-063, ND-064, ND-065, ND-074.

- Önce firma/ilk hesap ve kurtarma akışları; ardından kategori ve bulunabilirlik.
- Bildirim, güvenli ekler, çözüm açıklaması ve raporları ürün onayına göre seç.
- ND-074 yardım adresi küçük bir adım; gelişmiş profil ayrı karardır.

Çıkış ölçütü: rol bazlı uçtan uca kabul senaryoları, tenant izolasyonu, eski veri/API uyumluluğu. Ürün onayı yoksa kartlar aday olarak kalır.

Bağımlılıklar: ND-058 hesap tesliminde ND-059'u kullanır. Davet/kurtarma e-posta seçerse ND-067'nin yalnız gerekli teslim altyapısı öne alınabilir; bütün olay bildirim özelliği zorunlu olmaz. ND-060 yönetimi ile ND-034 kategori filtresi bağımsız küçük teslimler olabilir.

## 5. Gelişmiş ürün özellikleri

Görevler: ND-066, ND-067, ND-068, ND-069, ND-070, ND-071, ND-072, ND-073, ND-075, ND-076.

- CSV önce; Excel ancak ihtiyaç varsa.
- E-posta/push/SLA, kullanım ve sözleşme kanıtıyla.
- Toplu devir önce; otomatik atama sonra.
- Şablon, SSS, anket ve dil/tema opsiyonel.
- ND-075 özelleştirilebilir izinler şimdilik ertelenmiştir.

Çıkış ölçütü: fayda hipotezi, sınırlandırılmış MVP ve onaylı rol/veri sözleşmesi. Bunların tamamı zorunlu geliştirme veya production kapısı değildir.

## 6. Performans ve kullanıcı deneyimi

Görevler: ND-033, ND-034, ND-037, ND-045, ND-047.

- Temsilî veride sınırsız koleksiyonlar, arama ve büyük offset davranışını ölç.
- Count/liste tutarlılık beklentisini tanımla; yalnız ihtiyaçla snapshot/keyset seç.
- Yardımcı sorgu hatalarını ana görünümden ayır.
- Mobil klavye, focus, kontrast/zoom ve ekran okuyucuyu doğrula.

Çıkış ölçütü: önce/sonra ölçüm koşulları ve gerçek UX kanıtı; ölçülmemiş hızlanma veya erişilebilirlik uygunluğu iddiası yok. ND-034'ün kayıtlı görünüm gibi ürün genişlemesi ayrıca onay ister.

## 7. İleri seviye test ve DevOps

Görevler: ND-008, ND-024, ND-052, ND-053, ND-054, ND-055.

- Test fixture'ları, cleanup ve eski concurrency gruplarını sağlamlaştır.
- Gerçek proxy ve kontrollü browser cookie senaryolarını ayrı kanıt olarak tut.
- Toolchain/image girdileri ve güvenlik rapor kapılarını tekrarlanabilir yap.
- Mevcut beş zorunlu DB grubu ve testler korunur; flaky test atlanarak kapanmaz.
- Docker bağımlılık uyarıları kaynaklarıyla değerlendirilir; varsayımsal güncelleme yapılmaz.

Çıkış ölçütü: failure diagnostics hassas veri içermez; test hedefi güvenli; frontend/backend/DB kanıtları ayrı; CI sonucu gerçekten çalıştırıldığı zaman raporlanır.

## 8. Production hazırlığı

Görevler: ND-049, ND-050, ND-051, ND-056; diğer paketlerin gerekli kapılarıyla birlikte.

- Production config, TLS, secrets, migration/runtime rol ayrımı.
- Immutable release, staging dağıtımı ve veri uyumlu rollback.
- Tam restore/DR provası, operasyon runbook'ları.
- Monitoring/alarm, log retention, kapasite ve graceful shutdown doğrulaması.

Çıkış ölçütü aşağıdaki kapıların belgelenmiş şekilde karşılanmasıdır. Development Compose veya üç healthy servis tek başına yeterli değildir.

## Production öncesi zorunlu kabul kapıları

Bunlar PLAN-001 teknik hazırlık önerileridir; henüz karşılanmış sayılmaz. Hedef deployment/topoloji ve hizmet taahhütleri netleşince sorumlu tarafından onaylanmalıdır.

| Kapı | Kabul kanıtı | Görevler |
|---|---|---|
| Ortam ve secret ayrımı | Production ortamı, demo seed yok, TLS/Secure cookie/origin/trusted proxy; secret dağıtımı ve rotation runbook'u | ND-049, ND-039 |
| Veritabanı yetkisi | Runtime minimum DML; migration sahibi ayrı; negatif yetki testleri | ND-050 |
| Kurtarılabilirlik | İzole tam restore, veri/ilişki kontrolü, hedef RPO/RTO, saklama/off-host politika ve prova kaydı | ND-051 |
| Güvenli release | Sürümlü artifact, kontrollü migration, staging smoke, uygulama/veri uyumlu rollback; migration Down tek başına restore sayılmaz | ND-049, ND-054 |
| Güvenlik bakımı | Hedef SDK/runtime/image ve direct/transitive paketlerin güncel taraması; kabul edilemez açıklar kapalı; policy belgeli | ND-055; yerel ND-021 ayrı bakım |
| Kimlik ve tenant sınırı | Kritik rol/kaynak/tenant regresyonları; gerçek proxy ve cookie senaryoları; açık auth risklerinde çözüm veya kapsam kısıtı/resmî risk kararı | ND-024, ND-027, ND-031, ND-039, ND-040, ND-041, ND-053 |
| Veri bütünlüğü | Atama ve commit sınırları için kontrollü PG testleri; LWW kararı açık; geçmiş/not görünürlüğü korunur | ND-029, ND-030, ND-032, ND-036 |
| Operasyon | Sağlık/readiness, alarmlar, hassas verisiz loglar, kaynak/retention sınırları, kapasite ve shutdown provası | ND-042 kayıt çekirdeği, ND-056 |
| Kullanılabilir temel akış | Hedef rollerle kritik tarayıcı akışları, klavye/focus doğrulaması, bilinen engelleyici taslak/gösterim hataları kapalı | ND-043–047, ND-053 |
| Müşteri açılışı | Gerçek firma ve ilk hesabın kontrollü kurulumu, güvenli hesap kurtarma/operasyon desteği; ürün MVP kapsamı onaylı | ND-058, ND-059 |

Açık yüksek riskler sessizce kabul edilmez. Opsiyonel audit ekranı, SLA, anket, tema veya push bütün production dağıtımları için zorunlu değildir. Sözleşmeli SLA veya sektör düzenlemesi doğarsa ilgili kapı ayrıca tanımlanır. Yerel SDK bakımı hedef container'ın güvenli olduğuna kanıt değildir; ortamlar ayrı değerlendirilir.

## Teknoloji kararları ve ertelenenler

| Senaryo | Önce değerlendir | Yalnız ihtiyaç varsa |
|---|---|---|
| Ekipte veri yenileme | Manuel/refetch veya sınırlı polling | SignalR |
| Güvenilir olay teslimi | PostgreSQL iş kaydı + küçük worker | Outbox ve uygun kalıcı scheduler |
| Zamanlı SLA/e-posta | BackgroundService'in dayanıklılık sınırları | Hangfire veya Quartz.NET; ikisi birden değil |
| Dosya ekleri | Yetki/kota/saklama politikası | Object Storage |
| Performans/operasyon | Temsilî ölçüm ve temel alarm | OpenTelemetry |
| UI kanıtı | Mevcut manuel akışların seçilmiş otomasyonu | Playwright veya mevcut güvenli tarayıcı altyapısı |
| Dağıtık sistem | Mevcut monolith/DB yeterliliği | Redis/RabbitMQ yalnız somut ölçek/teslim ihtiyacıyla |

Microservices ve Kubernetes şimdilik kapsam dışıdır. Yeni kalıcı görev açılmadı; somut gereksinim yoktur. Teknoloji eklemek tek başına ürün çıktısı değildir. Yeni bağımlılık veya sistem aracı bu planla kurulmaz.

## Görev seçimi ve kapanış

Sonraki seçim için kalan küçük hata işleri (ND-046), yüksek etkili risk doğrulamaları (ND-029/031/039) ve bir test altyapısı işi (ND-052/024) kapasiteye göre birlikte ele alınabilir; hepsi aynı haftaya taahhüt edilmez. Ürün kartı seçilmeden kullanıcı ihtiyacı onaylanır.

Her görev kapanışında kaynak audit ID'leri korunur; ilgili kabul kanıtı, regresyon, review ve kalan sınırlar kaydedilir. Birleşik görevin yalnız bir alt kapsamı tamamlanırsa bütün audit ID'leri kapandı sayılmaz. Yeni bulgu ayrı ID ile izlenir; geçmiş rapor yeniden yazılmaz.

Bu plan sırasında hiçbir uygulama, test, build, Docker/DB veya bağımlılık işlemi yapılmadı.

[Master backlog](master-backlog.md) · [Audit özeti](../audits/audit-summary.md) · [README](../../README.md).
