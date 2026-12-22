# Audit Summary — PLAN-001

Tarih: 22 Aralık 2026. Bu belge oturumda tamamlanan AUDIT-001–005 raporlarını özetler. Audit kaynakları sohbet raporlarıdır; bu dosya tam raporların yeni bir kaynak kod denetimi değildir. Raporlarda incelenen HEAD 719e629 idi. PLAN-001 sırasında yalnız README/backlog kimlikleri ve belge kuralları dar kapsamlı okundu.

## Sonuç ve dağılım

| Denetim | İnceleme maddesi | Sonuç |
|---|---:|---|
| AUDIT-001 — Mimari/backend/DB | 12 | Modular Monolith uygun; normalization, concurrency sınırları ve sürdürülebilirlik işleri var. |
| AUDIT-002 — Güvenlik/session | 6 | Çok katmanlı kontroller korunmalı; proxy, olay kaydı ve kalan session kapsamları açık. |
| AUDIT-003 — Frontend/UI/UX | 9 | Mevcut React/Query yaklaşımı uygun; taslak/pagination/fallback ve erişilebilirlik iyileştirmeleri gerekli. |
| AUDIT-004 — Test/DevOps/production | 9 | Geliştirme/CI temeli güçlü; production teslim kapıları eksik. |
| AUDIT-005 — Ürün boşlukları | 22 | Temel ürün mevcut; onboarding/hesap/kategori ve operasyon genişlemeleri önceliklendirilebilir. |
| Toplam | **58** | **36 teknik bulgu + 22 ürün adayı** |

Teknik kategori dağılımı: 4 BUG, 9 DEBT, 8 MISSING, 1 REDUNDANT, 14 RISK. Teknik öncelikler: 3 P1, 28 P2, 5 P3; P0 yok. P1'ler production kapılarıdır, doğrulanmış canlı istismar değildir.

Ürün sınıfları: 3 Must Have, 8 Should Have, 10 Could Have, 1 Won't Have Now. Bu sınıflar müşteri onayı değildir. Özelliğin bulunmaması tek başına bug değildir. Ürün adaylarına backlog'da atanan P2/P3 planlama öncelikleridir; orijinal MoSCoW sınıfı aşağıda ayrıca korunmuştur.

## Kanıt ve doğrulama sınırları

- Kodla doğrulanan yapı/davranış, canlı sistemde deneysel yeniden üretimle aynı değildir.
- Beş denetim salt okunurdu; yeni test, build, Docker/DB işlemi, saldırı denemesi veya bağımlılık taraması yapılmadı.
- Test dosyalarının varlığı başarı, coverage veya güvenlik garantisi değildir. Eski günlük test sayıları bu plana yeni sonuç diye aktarılmadı.
- Tarayıcı görünümü, focus, ekran okuyucu, cookie ordering ve çoklu sekme yarışları otomatik doğrulanmış sayılmadı.
- Query plan, yük, runtime DB yetkisi, tam restore, production deployment ve güncel CVE durumu bu auditlerde deneysel doğrulanmadı.
- Önceki tamamlanan ND-015–019/025/026 işleri yeniden açılmaz. Kalan kapsamlar ayrı görevlerde izlenir.
- Kullanıcı araştırması/telemetri yapılmadı; kullanım değeri ve iş yükleri öneridir. Kullanılmayan ekran veya performans kazanımı iddiası üretilmez.
- AUDIT-001–005 raporlarının oturumdaki içerik/özetleri erişilebilirdi; eksik bir audit raporu tahmin edilmedi. Tam raporların ayrı repository dosyaları varmış gibi bağlantı üretilmedi.
- ND-022–024 isimleri bu PLAN-001 talebindeki tanımlardır; önceki AUDIT-002 bunların belge eşlemesini teyit edememişti. Bu yeni açık talep eşlemeyi netleştirir.

<a id="izlenebilirlik-tablosu"></a>

## İzlenebilirlik tablosu

Her ID bir kez listelenir; çoklu görev karşılığı gerekçeli bölünmedir. Görev kartlarında kapsam, kabul kriteri, bağımlılık ve tahmin vardır.

| Audit ID | Kategori | Orijinal öncelik/sınıf | Konu | Kanıt seviyesi | Backlog |
|---|---|---|---|---|---|
| AUD1-001 | BUG | P2 | Normalize edilmiş girdi sınırları | Kodda doğrulanan davranış | [ND-028](../planning/master-backlog.md#nd-028) |
| AUD1-002 | RISK | P2 | Atama/pasifleştirme yarışı | Koddan çıkarılan potansiyel yarış | [ND-029](../planning/master-backlog.md#nd-029) |
| AUD1-003 | RISK | P2 | Duplicate kullanıcı yarışında hata eşleme | Potansiyel concurrency sonucu | [ND-030](../planning/master-backlog.md#nd-030) |
| AUD1-004 | RISK | P2 | SaveChanges overload write guard kapsamı | Eksik kapsam kodda; mevcut bypass kanıtı yok | [ND-031](../planning/master-backlog.md#nd-031) |
| AUD1-005 | RISK | P2 | Özel not commit sonrası yazar sorgusu | Potansiyel post-commit hata | [ND-032](../planning/master-backlog.md#nd-032) |
| AUD1-006 | RISK | P2 | Sınırsız koleksiyonlar | Sorgu yapısı doğrulandı; hacim etkisi ölçülmedi | [ND-033](../planning/master-backlog.md#nd-033) |
| AUD1-007 | DEBT | P2 | Arama/index ve dashboard sorgu maliyeti | Statik değerlendirme; plan/yük ölçülmedi | [ND-034](../planning/master-backlog.md#nd-034) |
| AUD1-008 | MISSING | P2 | CancellationToken aktarımı | Kodda eksik aktarım | [ND-035](../planning/master-backlog.md#nd-035) |
| AUD1-009 | DEBT | P2 | Etiket/ayar Last Write Wins | Mevcut politika kodda doğrulandı | [ND-036](../planning/master-backlog.md#nd-036) |
| AUD1-010 | DEBT | P2 | Count ve sayfa snapshot ayrılığı | Sorgu sınırı doğrulandı; yarış çalıştırılmadı | [ND-037](../planning/master-backlog.md#nd-037) |
| AUD1-011 | DEBT | P3 | Endpoint/DTO sorumluluk bağları | Statik mimari değerlendirme | [ND-038](../planning/master-backlog.md#nd-038) |
| AUD1-012 | REDUNDANT | P3 | Kullanılmayan Roles.Staff | Önceki audit kapsamındaki kullanım araması | [ND-038](../planning/master-backlog.md#nd-038) |
| AUD2-001 | RISK | P2 | Proxy ve rate limit kapsamı | Topolojiye bağlı potansiyel risk | [ND-039](../planning/master-backlog.md#nd-039) |
| AUD2-002 | MISSING | P2 | Login runtime response validation | Kodda eksik kontrol; backend bypass iddiası yok | [ND-040](../planning/master-backlog.md#nd-040) |
| AUD2-003 | RISK | P2 | IdentityResult/lockout hata yönetimi | Sonuç kontrolü eksik; concurrency etkisi denenmedi | [ND-041](../planning/master-backlog.md#nd-041) |
| AUD2-004 | MISSING | P2 | Uygulama güvenlik olay kayıtları | İlgili uygulama olayları eksik; framework logları yok sayılmadı | [ND-042](../planning/master-backlog.md#nd-042) |
| AUD2-005 | RISK | P2 | Sekmeler arası refresh koordinasyonu | Single Flight kapsamından çıkarım; tarayıcı yarışı denenmedi | [ND-027](../planning/master-backlog.md#nd-027) |
| AUD2-006 | DEBT | P2 | Kalıcı recovery ve bekleyen transport | Bellek/süre sınırı doğrulandı; gerçek tarayıcı sonucu değil | [ND-022](../planning/master-backlog.md#nd-022), [ND-023](../planning/master-backlog.md#nd-023) |
| AUD3-001 | RISK | P2 | Talep değişiminde taslak state'i | Koddan çıkarım; DOM deneyi yapılmadı | [ND-043](../planning/master-backlog.md#nd-043) |
| AUD3-002 | BUG | P2 | Ortak mutation sonrası taslak temizleme | Callback/form key davranışı kodda | [ND-043](../planning/master-backlog.md#nd-043) |
| AUD3-003 | BUG | P2 | Pasif atanan kişinin yanlış gösterimi | Aktif katalog fallback'i kodda | [ND-044](../planning/master-backlog.md#nd-044) |
| AUD3-004 | RISK | P2 | Yardımcı sorgu hatasında tüm detayın kapanması | Kod yolu doğrulandı; tarayıcı deneyi yok | [ND-045](../planning/master-backlog.md#nd-045) |
| AUD3-005 | BUG | P2 | Normal listede geçersiz sayfa düzeltmesi yok | Watchlist dışındaki kapsam kodda | [ND-046](../planning/master-backlog.md#nd-046) |
| AUD3-006 | RISK | P2 | Mobil menü focus ve erişilebilirlik | Statik risk; görsel/ekran okuyucu doğrulaması yok | [ND-047](../planning/master-backlog.md#nd-047) |
| AUD3-007 | DEBT | P3 | Circular dependency, dosya organizasyonu ve tipler | Statik mimari kanıt | [ND-038](../planning/master-backlog.md#nd-038) |
| AUD3-008 | DEBT | P3 | Her arama değişiminde API isteği | Kod davranışı; performans etkisi ölçülmedi | [ND-034](../planning/master-backlog.md#nd-034) |
| AUD3-009 | DEBT | P3 | Geniş etiket invalidation kapsamı | Sorgu prefix kapsamı kodda | [ND-048](../planning/master-backlog.md#nd-048) |
| AUD4-001 | MISSING | P1 | Production release/deploy/rollback | İncelenen konfigürasyonlarda eksik; launch gate | [ND-049](../planning/master-backlog.md#nd-049) |
| AUD4-002 | RISK | P1 | Bootstrap/runtime DB hesabının ortak olması | Konfigürasyon kanıtı; canlı privilege sorgusu yok | [ND-050](../planning/master-backlog.md#nd-050) |
| AUD4-003 | MISSING | P1 | Tam restore ve DR provası | Belgede sınır açık; restore yapılmadı | [ND-051](../planning/master-backlog.md#nd-051) |
| AUD4-004 | RISK | P2 | Fixture ve cleanup izolasyonu | Script yapısından risk; paralel test çalıştırılmadı | [ND-052](../planning/master-backlog.md#nd-052) |
| AUD4-005 | RISK | P2 | Eski concurrency gruplarındaki wait/sleep | Statik kanıt; ND-025 düzeltilmiş grup değildir | [ND-052](../planning/master-backlog.md#nd-052) |
| AUD4-006 | MISSING | P2 | CI frontend proxy kabul kapsamı | Workflow/script hedefi doğrulandı; CI çalıştırılmadı | [ND-053](../planning/master-backlog.md#nd-053) |
| AUD4-007 | DEBT | P2 | Mutable toolchain/image girdileri | Konfigürasyon kanıtı | [ND-054](../planning/master-backlog.md#nd-054) |
| AUD4-008 | MISSING | P2 | Kapsamlı bağımlılık/image güvenlik kapıları | Restore audit korunuyor; güncel CVE taraması yapılmadı | [ND-055](../planning/master-backlog.md#nd-055) |
| AUD4-009 | MISSING | P2 | Monitoring ve lifecycle doğrulaması | Operasyonel kapsam eksik; ölçüm yok | [ND-056](../planning/master-backlog.md#nd-056) |
| AUD5-001 | Ürün adayı | Must Have | Dashboard metrik ifadeleri | Kodla doğrulanan anlam tutarsızlığı; çözüm ürün önerisi | [ND-057](../planning/master-backlog.md#nd-057) |
| AUD5-002 | Ürün adayı | Must Have | Tenant onboarding | Seed/endpoint kapsamı doğrulandı; kapsam önerisi | [ND-058](../planning/master-backlog.md#nd-058) |
| AUD5-003 | Ürün adayı | Must Have | Davet ve hesap kurtarma | Mevcut akış boşluğu doğrulandı; kapsam önerisi | [ND-059](../planning/master-backlog.md#nd-059) |
| AUD5-004 | Ürün adayı | Should Have | Kategori yönetimi | GET/seçim var; yönetim akışı yok | [ND-060](../planning/master-backlog.md#nd-060) |
| AUD5-005 | Ürün adayı | Should Have | Bulunabilirlik ve kayıtlı görünümler | Kategori API/UI farkı ve başlık araması doğrulandı; genişleme öneri | [ND-034](../planning/master-backlog.md#nd-034) |
| AUD5-006 | Ürün adayı | Should Have | Güvenilir talep referansı | Kısa GUID gösterimi doğrulandı; gerçek çakışma kanıtı yok | [ND-061](../planning/master-backlog.md#nd-061) |
| AUD5-007 | Ürün adayı | Should Have | Uygulama içi bildirim | İncelenen üründe yok; ihtiyaç önerisi | [ND-062](../planning/master-backlog.md#nd-062) |
| AUD5-008 | Ürün adayı | Should Have | Dosya/ekran görüntüsü | İncelenen üründe yok; ihtiyaç önerisi | [ND-063](../planning/master-backlog.md#nd-063) |
| AUD5-009 | Ürün adayı | Should Have | Çözüm açıklaması/kapanış politikası | Mevcut yaşam döngüsü doğru; değişiklik önerisi | [ND-064](../planning/master-backlog.md#nd-064) |
| AUD5-010 | Ürün adayı | Should Have | Operasyon raporları | Temel dashboard var; analitik genişleme önerisi | [ND-065](../planning/master-backlog.md#nd-065) |
| AUD5-011 | Ürün adayı | Could Have | CSV/Excel | İncelenen üründe yok; opsiyonel | [ND-066](../planning/master-backlog.md#nd-066) |
| AUD5-012 | Ürün adayı | Could Have | E-posta bildirimi | Destek adresi var; gönderim yok; opsiyonel | [ND-067](../planning/master-backlog.md#nd-067) |
| AUD5-013 | Ürün adayı | Could Have | Gerçek zamanlı güncellemeler | Refetch var; server push önerisi | [ND-068](../planning/master-backlog.md#nd-068) |
| AUD5-014 | Ürün adayı | Could Have | SLA/escalation | Sözleşme ihtiyacına bağlı öneri | [ND-069](../planning/master-backlog.md#nd-069) |
| AUD5-015 | Ürün adayı | Could Have | Otomatik atama/toplu devir | Manuel atama mevcut; genişleme önerisi | [ND-070](../planning/master-backlog.md#nd-070) |
| AUD5-016 | Ürün adayı | Could Have | Hazır yanıtlar | Opsiyonel ürün önerisi | [ND-071](../planning/master-backlog.md#nd-071) |
| AUD5-017 | Ürün adayı | Could Have | Bilgi bankası/SSS | Opsiyonel ürün önerisi | [ND-072](../planning/master-backlog.md#nd-072) |
| AUD5-018 | Ürün adayı | Could Have | Memnuniyet anketi | Opsiyonel ürün önerisi | [ND-073](../planning/master-backlog.md#nd-073) |
| AUD5-019 | Ürün adayı | Should Have | Sistem audit görünümü | TicketHistory mevcut; yönetim yüzeyi önerisi | [ND-042](../planning/master-backlog.md#nd-042) |
| AUD5-020 | Ürün adayı | Could Have | Profil/yardım bilgileri | Salt okunur profil ve destek adresi tüketimi doğrulandı | [ND-074](../planning/master-backlog.md#nd-074) |
| AUD5-021 | Ürün adayı | Won't Have Now | Özelleştirilebilir izinler | Mevcut sabit roller yeterli; ertelenmiş öneri | [ND-075](../planning/master-backlog.md#nd-075) |
| AUD5-022 | Ürün adayı | Could Have | Dil/tema | Türkçe/tek tema mevcut; opsiyonel | [ND-076](../planning/master-backlog.md#nd-076) |
## Birleşen ve ayrılan kapsamlar

| Backlog | Kaynaklar | Gerekçe |
|---|---|---|
| ND-034 | AUD1-007, AUD3-008, AUD5-005 | Aynı arama/listenin DB, istek davranışı ve ürün bulunabilirliği; yeni filtreler ayrıca ürün onayı ister. |
| ND-038 | AUD1-011, AUD1-012, AUD3-007 | Küçük sorumluluk ayrımı, circular dependency ve gereksiz kod temizliği; yeniden yazım değil. |
| ND-042 | AUD2-004, AUD5-019 | Olay üretimi ve güvenli saklama ortak temel; yönetim ekranı ayrı opsiyonel kapsam onayıdır. |
| ND-043 | AUD3-001, AUD3-002 | Aynı detay formunun kaynak/işlem kimliği ve taslak yaşam döngüsü. |
| ND-052 | AUD4-004, AUD4-005 | Fixture/cleanup ve kontrollü concurrency bariyerlerinin ortak test güvenilirliği hedefi. |
| ND-022 ve ND-023 | AUD2-006 | Timeout ile kalıcı recovery farklı teslimler; eski görev kimlikleri korunur. |

58 madde **52 audit bağlantılı göreve** karşılık gelir. AUD2-006 bölünmesi nedeniyle 59 audit–görev bağlantısı vardır; birleşmeler benzersiz görev sayısını 52'ye indirir. Audit ID'si olmayan üç mevcut görev (ND-008/021/024) eklenince toplam **55** kart olur. ND-022/023 zaten bu 52'nin içindedir. Önceki ekran okuyucu, SDK ve restore gibi açık işler kaybolmaz.

## Korunması gereken yapılar

- Tek dağıtımlı Modular Monolith; gereksiz repository/microservice katmanı eklememe.
- Tenant query filter, composite FK, kaynak sahipliği ve rol kontrolleri; karar mercii backend.
- Parametreli sorgular, optimistic concurrency, no-op davranışı ve atomik domain/geçmiş yazımı.
- Özel notların müşteri görünür alanlardan ayrılması; Watchlist'in kullanıcıya özel ve idempotent olması.
- ND-011 isteğe bağlı history sözleşmesi ve frontend'in ayrı sayfalı geçmiş kullanımı.
- Identity/JWT doğrulaması, revocable session, purpose ayrımlı logout credential, rotation koşulları ve Origin/cookie korumaları.
- Session generation/scope, operation ownership, mutation callback izolasyonu, fail-closed recovery, BroadcastChannel doğrulama/tekrar engelleme.
- Mevcut React/TypeScript/TanStack Query; role-aware guard ve hedefli cache yaklaşımı.
- Gerçek PostgreSQL kısıt/transaction testleri; düzeltilmiş ND-025 asenkron lock barrier.
- Release/typecheck/lint/test/model kontrol temeli; NuGetAudit ve TreatWarningsAsErrors; beş zorunlu DB flag'i.
- Ayrı NovaDesk kaynakları, secret'ların Git dışında tutulması, multi-stage build ve mevcut health checks.

## Önceki bulgulara referans ilkesi

Yeni ürün işi teknik borcun tekrar kopyası değildir. Örneğin toplu devir ND-029 tutarlılığına, raporlama ND-034 ölçümlerine, audit ekranı ND-042 olay sözleşmesine bağlıdır. Yeni auth veya kapsamlı mimari yeniden yazım planlanmamıştır.

[Master backlog](../planning/master-backlog.md) · [Roadmap](../planning/development-roadmap.md) · [README](../../README.md).
