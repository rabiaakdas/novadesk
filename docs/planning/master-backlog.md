# Master Backlog — PLAN-001

Tarih: 22 Aralık 2026. Kaynak: bu oturumdaki AUDIT-001–005 raporları, mevcut README açık borçları ve PLAN-001 talebi. Yeni kaynak kod denetimi yapılmadı.

## Kapsam ve yönetim

55 benzersiz görev: 5 mevcut kimlik (ND-008, ND-021–024) ve 50 yeni kimlik (ND-027–076). Yeni aralık bu planla ayrılmıştır; incelenen ilgili backlog belgelerinde çakışma bulunmadı. Geçmiş günlükler topluca taranmadı. ND-022–024 başlıkları PLAN-001'de verilen açık tanımlarla korunmuştur.

58 inceleme maddesi [audit izlenebilirlik tablosunda](../audits/audit-summary.md#izlenebilirlik-tablosu) korunur. İlişkili bulgular bir görevde birleşebilir; AUD2-006 iki mevcut göreve ayrılır. Audit sayısı görev sayısı değildir.

Tamamlanan ND-001–007, ND-009–020, ND-025 ve ND-026 yeniden açılmaz. ND-003 tekrar koşuyla, ND-010/014 analiz olarak tamamlanmıştır. ND-008 incelemesi tamamlanmış; yalnız uyarı takibi sürer. ND-021 analizi tamamlanmış; yerel bakım açıktır. Eğitim ve QA kayıtları README'de korunur.

- P0 kritik, P1 yüksek veya production kapısı, P2 orta, P3 düşük/opsiyonel. Doğrulanmış P0 yoktur. Production kapısı canlı istismar bulunduğu anlamına gelmez.
- Must Have, Should Have, Could Have ve Won't Have Now ürün önerisidir; onaylanmış müşteri gereksinimi veya teslim taahhüdü değildir.
- Açık iş henüz yapılmamıştır. Risk doğrulaması/analiz gerekli işleri uygulama öncesi kanıt/karar gerektirir. Ürün adayı, opsiyonel ve ertelenmiş işler onaysız başlamaz.
- Tahminler tek geliştirici için kaba kişi-gündür; inceleme, ilgili uygulama/test/belgelemeyi kapsar. Paylaşılan kapsamlar nedeniyle toplanıp takvim taahhüdü yapılamaz.
- Kabul kriterleri gelecekte yapılacak kontrollerdir; başarılı test sonucu değildir.
- Kanıt seviyesi audit tablosunda korunur. Eksik koruma her zaman deneysel olarak üretilmiş hata değildir.
- Paketler [roadmap](development-roadmap.md) ile eşleşir; katı sprint sırası değildir.

## Görev dizini

| Görev | Başlık | Öncelik | Durum | Paket |
|---|---|---|---|---|
| [ND-008](#nd-008) | Frontend bağımlılık uyarılarının takibi | P3 | Takipte | 7 |
| [ND-021](#nd-021) | Yerel SDK/runtime güvenlik bakımı | P1 | Açık bakım | 2 |
| [ND-022](#nd-022) | Auth transition ve refresh timeout | P2 | Analiz gerekli | 2 |
| [ND-023](#nd-023) | Kalıcı recovery mekanizması | P2 | Analiz gerekli | 2 |
| [ND-024](#nd-024) | Gerçek tarayıcı cookie yarış testleri | P1 | Açık doğrulama | 7 |
| [ND-027](#nd-027) | Sekmeler arası refresh koordinasyonu | P2 | Analiz gerekli | 2 |
| [ND-028](#nd-028) | Normalize edilmiş girdi doğrulaması | P2 | Tamamlandı | 1 |
| [ND-029](#nd-029) | Atama ve personel pasifleştirme tutarlılığı | P2 | Risk doğrulaması gerekli | 2 |
| [ND-030](#nd-030) | Eşzamanlı duplicate kullanıcı hata sözleşmesi | P2 | Tamamlandı | 1 |
| [ND-031](#nd-031) | Tenant write guard kapsamı | P2 | Risk doğrulaması gerekli | 2 |
| [ND-032](#nd-032) | Özel not commit sonrası response güvenilirliği | P2 | Risk doğrulaması gerekli | 2 |
| [ND-033](#nd-033) | Büyüyen koleksiyonların sınırlandırılması | P2 | Analiz gerekli | 6 |
| [ND-034](#nd-034) | Talep bulunabilirliği ve sorgu deneyimi | P2 | Kısmen tamamlandı — kategori filtresi; kalan kapsam açık | 6 |
| [ND-035](#nd-035) | Request cancellation aktarımı | P2 | Açık | 3 |
| [ND-036](#nd-036) | Etiket ve ayar eşzamanlı düzenleme politikası | P2 | Karar gerekli | 2 |
| [ND-037](#nd-037) | Count/sayfa tutarlılığı ve offset sınırları | P2 | Analiz gerekli | 6 |
| [ND-038](#nd-038) | Modül sınırları ve küçük kod sadeleştirmeleri | P3 | Açık | 3 |
| [ND-039](#nd-039) | Proxy istemci IP ve rate limiting | P2 | Risk doğrulaması gerekli | 2 |
| [ND-040](#nd-040) | Login response ve tarih runtime doğrulaması | P2 | Açık | 1 |
| [ND-041](#nd-041) | Identity lockout sonuçlarının ele alınması | P2 | Risk doğrulaması gerekli | 2 |
| [ND-042](#nd-042) | Güvenlik olayları ve yönetim audit görünümü | P2 | Çekirdek açık; UI adayı — Should Have | 2 |
| [ND-043](#nd-043) | Talep detay taslaklarının izolasyonu | P2 | Tamamlandı | 1 |
| [ND-044](#nd-044) | Pasif atanmış personelin doğru gösterimi | P2 | Tamamlandı | 1 |
| [ND-045](#nd-045) | Yardımcı sorgu hatalarının ayrılması | P2 | Tamamlandı | 6 |
| [ND-046](#nd-046) | Bütün listelerde geçersiz sayfa yönetimi | P2 | Açık | 1 |
| [ND-047](#nd-047) | Mobil navigasyon ve erişilebilirlik | P2 | Açık doğrulama | 6 |
| [ND-048](#nd-048) | Etiket işlemlerinde hedefli invalidation | P3 | Açık | 3 |
| [ND-049](#nd-049) | Production dağıtımı ve geri dönüş | P1 | Production kapısı — açık | 8 |
| [ND-050](#nd-050) | Migration/runtime DB yetki ayrımı | P1 | Production kapısı — açık | 8 |
| [ND-051](#nd-051) | Tam backup/restore ve DR provası | P1 | Production kapısı — açık | 8 |
| [ND-052](#nd-052) | DB test fixture ve concurrency deterministikliği | P2 | Açık | 7 |
| [ND-053](#nd-053) | CI frontend proxy kabul kapsamı | P2 | Açık | 7 |
| [ND-054](#nd-054) | Tekrarlanabilir toolchain/image girdileri | P2 | Açık | 7 |
| [ND-055](#nd-055) | CI bağımlılık ve image güvenlik kapıları | P2 | Açık | 7 |
| [ND-056](#nd-056) | Operasyonel görünürlük ve kapasite/lifecycle | P2 | Açık; production kapısı kapsamı var | 8 |
| [ND-057](#nd-057) | Dashboard metrik ifadelerinin doğruluğu | P2 | Tamamlandı | 1 |
| [ND-058](#nd-058) | Kontrollü tenant onboarding | P2 | Ürün adayı — Must Have | 4 |
| [ND-059](#nd-059) | Kullanıcı daveti ve hesap kurtarma | P2 | Ürün adayı — Must Have | 4 |
| [ND-060](#nd-060) | Tenant kategori yönetimi | P2 | Ürün adayı — Should Have | 4 |
| [ND-061](#nd-061) | Güvenilir talep referansı | P2 | Ürün adayı — Should Have | 4 |
| [ND-062](#nd-062) | Uygulama içi bildirim ve okunmamış durumu | P2 | Ürün adayı — Should Have | 4 |
| [ND-063](#nd-063) | Güvenli dosya ve ekran görüntüsü ekleri | P2 | Ürün adayı — Should Have | 4 |
| [ND-064](#nd-064) | Çözüm açıklaması ve kapanış politikası | P2 | Ürün adayı — Should Have | 4 |
| [ND-065](#nd-065) | Dönemsel operasyon raporları | P2 | Ürün adayı — Should Have | 4 |
| [ND-066](#nd-066) | Filtrelenmiş CSV dışa aktarma | P3 | Opsiyonel — Could Have | 5 |
| [ND-067](#nd-067) | E-posta olay bildirimleri | P3 | Opsiyonel — Could Have | 5 |
| [ND-068](#nd-068) | Gerçek zamanlı talep güncellemeleri | P3 | Opsiyonel — Could Have | 5 |
| [ND-069](#nd-069) | SLA ve escalation | P3 | Opsiyonel — Could Have | 5 |
| [ND-070](#nd-070) | Toplu devir ve basit otomatik atama | P3 | Opsiyonel — Could Have | 5 |
| [ND-071](#nd-071) | Hazır yanıt şablonları | P3 | Opsiyonel — Could Have | 5 |
| [ND-072](#nd-072) | Bilgi bankası ve SSS | P3 | Opsiyonel — Could Have | 5 |
| [ND-073](#nd-073) | Çözüm sonrası memnuniyet anketi | P3 | Opsiyonel — Could Have | 5 |
| [ND-074](#nd-074) | Profil ve yardım bilgilerinin tamamlanması | P3 | Opsiyonel — Could Have | 4 |
| [ND-075](#nd-075) | Özelleştirilebilir rol ve izinler | P3 | Ertelendi — Won't Have Now | 5 |
| [ND-076](#nd-076) | Dil ve tema tercihleri | P3 | Opsiyonel — Could Have | 5 |

## Görev kartları

<a id="nd-008"></a>

### ND-008 — Frontend bağımlılık uyarılarının takibi

| Alan | Değer |
|---|---|
| Kategori | Bakım |
| Öncelik | P3 |
| Durum | Takipte |
| Kaynak audit ID'leri | — |
| Problem / özellik | İnceleme tamamlandı; ESLint/esbuild uyarıları açık. |
| Beklenen sonuç | Kaynağı doğrulanmış uyarılar ve gerekçeli, sınırlı bakım kararı. |
| Temel kabul kriterleri | Tam uyarı kaynağı kaydedilir; yalnız gerekli bakım yapılır; gereksiz paket yükseltilmez. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 0,5–1 kişi-gün |
| Öğrenilecek kavramlar | Dependency Tree, Deprecation |
| Roadmap paketi | 7 |

<a id="nd-021"></a>

### ND-021 — Yerel SDK/runtime güvenlik bakımı

| Alan | Değer |
|---|---|
| Kategori | Güvenlik |
| Öncelik | P1 |
| Durum | Açık bakım |
| Kaynak audit ID'leri | — |
| Problem / özellik | Analiz tamamlandı; yerel güncelleme uygulanmadı. |
| Beklenen sonuç | Diğer projelerin ihtiyaçları dikkate alınarak güvenli, desteklenen yerel araç zinciri. |
| Temel kabul kriterleri | Resmi sürüm/CVE durumu işlem öncesi doğrulanır; diğer projelere etki ve geri dönüş planı hazırlanır; kurulum ayrıca yetkilendirilir. |
| Bağımlılıklar | Kullanıcı bakım onayı |
| Tahmini iş yükü | 0,5–1 kişi-gün |
| Öğrenilecek kavramlar | SDK, Runtime, Patch Management |
| Roadmap paketi | 2 |

<a id="nd-022"></a>

### ND-022 — Auth transition ve refresh timeout

| Alan | Değer |
|---|---|
| Kategori | Dayanıklılık |
| Öncelik | P2 |
| Durum | Analiz gerekli |
| Kaynak audit ID'leri | AUD2-006 |
| Problem / özellik | Uyarı süresi bekleyen transport'u sonlandırmaz. |
| Beklenen sonuç | Sınırsız bekleme yerine güvenlik garantilerini koruyan timeout/recovery davranışı. |
| Temel kabul kriterleri | Kontrollü timeout ve geç yanıt test edilir; operation ownership korunur; abort server/cookie etkisini geri alma sayılmaz; kör refresh retry eklenmez. |
| Bağımlılıklar | ND-024 doğrulama planı; ND-023 ile tasarım eşgüdümü |
| Tahmini iş yükü | 2–4 kişi-gün |
| Öğrenilecek kavramlar | Timeout, Ambiguous Outcome, Ownership |
| Roadmap paketi | 2 |

<a id="nd-023"></a>

### ND-023 — Kalıcı recovery mekanizması

| Alan | Değer |
|---|---|
| Kategori | Dayanıklılık |
| Öncelik | P2 |
| Durum | Analiz gerekli |
| Kaynak audit ID'leri | AUD2-006 |
| Problem / özellik | Recovery JavaScript bağlamıyla sınırlı; reload sonrası garanti aynı değil. |
| Beklenen sonuç | Sayfa yenilendiğinde belirsiz oturumun yanlışlıkla kullanılmasını önleyen recovery sözleşmesi. |
| Temel kabul kriterleri | Reload için güvenli recovery sözleşmesi; token storage'a taşınmaz; başarısız logout başarı sayılmaz; yalnız güvenli doğrulama sonrası giriş açılır. |
| Bağımlılıklar | ND-022/024 ile tasarım eşgüdümü |
| Tahmini iş yükü | 2–4 kişi-gün |
| Öğrenilecek kavramlar | Recovery, Fail-Closed, Persistence |
| Roadmap paketi | 2 |

<a id="nd-024"></a>

### ND-024 — Gerçek tarayıcı cookie yarış testleri

| Alan | Değer |
|---|---|
| Kategori | Güvenlik testi |
| Öncelik | P1 |
| Durum | Açık doğrulama |
| Kaynak audit ID'leri | — |
| Problem / özellik | Mock fetch Set-Cookie sırasını kanıtlamaz. |
| Beklenen sonuç | JavaScript testlerinden ayrı, gerçek tarayıcı cookie sıralaması kanıtı. |
| Temel kabul kriterleri | İki session, refresh/logout sırası ve geç yanıt gerçek tarayıcıda kontrollü doğrulanır; HttpOnly okunmaz; kanıt ve limitler belgelenir. |
| Bağımlılıklar | Güvenli tarayıcı test altyapısı seçimi |
| Tahmini iş yükü | 3–5 kişi-gün |
| Öğrenilecek kavramlar | Browser Context, Cookie Ordering |
| Roadmap paketi | 7 |

<a id="nd-027"></a>

### ND-027 — Sekmeler arası refresh koordinasyonu

| Alan | Değer |
|---|---|
| Kategori | Güvenlik |
| Öncelik | P2 |
| Durum | Analiz gerekli |
| Kaynak audit ID'leri | AUD2-005 |
| Problem / özellik | Single Flight tek bağlamda; BroadcastChannel invalidation koordinasyon değildir. |
| Beklenen sonuç | Aynı paylaşılan refresh cookie için sekmeler arasında güvenli işlem sahipliği. |
| Temel kabul kriterleri | İki sekme, sahip sekmenin kapanması, geç yanıt doğrulanır; credential mesajda taşınmaz; ND-018 korunur. |
| Bağımlılıklar | ND-024; ND-022/023 tasarım sınırları |
| Tahmini iş yükü | 2–4 kişi-gün |
| Öğrenilecek kavramlar | Cross-Tab Coordination, Single Flight |
| Roadmap paketi | 2 |

<a id="nd-028"></a>

### ND-028 — Normalize edilmiş girdi doğrulaması

| Alan | Değer |
|---|---|
| Kategori | Hata düzeltme |
| Öncelik | P2 |
| Durum | Tamamlandı — 23.12.2026; [PR #17](https://github.com/rabiaakdas/novadesk/pull/17) |
| Kaynak audit ID'leri | AUD1-001 |
| Problem / özellik | Bazı oluşturma akışlarında trim öncesi validation sınır kuralını aşındırır. |
| Beklenen sonuç | Oluşturma ve düzenlemede normalize edilmiş değerler için aynı sınır kuralları. |
| Temel kabul kriterleri | Başlık/kullanıcı/firma girdileri trim sonrası doğrulanır; boşluk ve sınır değerleri test edilir. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 0,5–1 kişi-gün |
| Öğrenilecek kavramlar | Normalization, Validation |
| Roadmap paketi | 1 |

Teslim: ham ve Trim sonrası doğrulama, ilgili beş DTO için Türkçe DataAnnotations mesajları; 148 yeni test, 157/157 hedefli ve kullanıcı bildirimiyle 9/9 manuel kabul. 01cdc1c → 36b386d. [Gün 17 kanıtları](../workdays/day-017.md).

<a id="nd-029"></a>

### ND-029 — Atama ve personel pasifleştirme tutarlılığı

| Alan | Değer |
|---|---|
| Kategori | Veri bütünlüğü |
| Öncelik | P2 |
| Durum | Risk doğrulaması gerekli |
| Kaynak audit ID'leri | AUD1-002 |
| Problem / özellik | Aktif personel kontrolü ve pasifleştirme ortak kilit protokolünde değil. |
| Beklenen sonuç | Personel pasifleştirme/rol değişimi ile atama arasında korunan iş kuralı. |
| Temel kabul kriterleri | Gerçek PG üzerinde iki işlem sırası ve rol değişimi test edilir; geçersiz aktif atama engellenir; başka tenant etkilenmez. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 1–2 kişi-gün |
| Öğrenilecek kavramlar | Race Condition, Locking, Invariant |
| Roadmap paketi | 2 |

<a id="nd-030"></a>

### ND-030 — Eşzamanlı duplicate kullanıcı hata sözleşmesi

| Alan | Değer |
|---|---|
| Kategori | Hata yönetimi |
| Öncelik | P2 |
| Durum | Tamamlandı — 30.12.2026; PR #23 |
| Kaynak audit ID'leri | AUD1-003 |
| Problem / özellik | Ön kontrol yarışında unique constraint hatası 500'e düşebilir. |
| Beklenen sonuç | Beklenen duplicate yarışlarında 500 yerine kontrollü conflict yanıtı. |
| Temel kabul kriterleri | Paralel aynı e-posta kontrollü 409 verir; yalnız ilgili constraint eşlenir; ilgisiz DB hataları gizlenmez. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 0,5–1 kişi-gün |
| Öğrenilecek kavramlar | Unique Constraint, Conflict |
| Roadmap paketi | 1 |

Teslim: gerçek PostgreSQL yarışında 201 + 500 yeniden üretildi; yalnız ilgili SQLSTATE/constraint eşlemesiyle 201 + 409 doğrulandı. 8 yeni backend testi ve 16 API kontrolü; 165/165 hedefli backend, 16/16 API/PG ve kullanıcı doğrulamasıyla 4/4 manuel kabul. Cleanup dayanıklılığı ve CI entegrasyonu tamamlandı. 47c2eb1 → 6c7b047. Uzak CI, tam yerel regresyon ve cleanup hata enjeksiyonu doğrulanmadı. [Gün 22](../workdays/day-022.md).

<a id="nd-031"></a>

### ND-031 — Tenant write guard kapsamı

| Alan | Değer |
|---|---|
| Kategori | Güvenlik |
| Öncelik | P2 |
| Durum | Risk doğrulaması gerekli |
| Kaynak audit ID'leri | AUD1-004 |
| Problem / özellik | SaveChanges overload kapsamı eksik; mevcut çağrıda bypass kanıtlanmadı. |
| Beklenen sonuç | Desteklenen tüm kayıt girişlerinde açık ve test edilmiş tenant yazma sınırı. |
| Temel kabul kriterleri | Sync/bool overload ve raw/bulk sınırları değerlendirilir; desteklenen kayıt yollarında çapraz tenant negatif testleri bulunur. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 0,5–1 kişi-gün |
| Öğrenilecek kavramlar | Write Guard, Global Query Filter |
| Roadmap paketi | 2 |

<a id="nd-032"></a>

### ND-032 — Özel not commit sonrası response güvenilirliği

| Alan | Değer |
|---|---|
| Kategori | Veri bütünlüğü |
| Öncelik | P2 |
| Durum | Risk doğrulaması gerekli |
| Kaynak audit ID'leri | AUD1-005 |
| Problem / özellik | Commit sonrası yazar sorgusu kaydedilmiş işleme rağmen hata üretebilir. |
| Beklenen sonuç | Başarılı not kaydından sonra response üretimindeki belirsiz hata riskinin azaltılması. |
| Temel kabul kriterleri | Yazar çözümleme/commit sınırı düzenlenir; kontrollü hata altında belirsiz sonuç ve duplicate riski test edilir. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 0,5–1 kişi-gün |
| Öğrenilecek kavramlar | Transaction Boundary, Post-Commit Failure |
| Roadmap paketi | 2 |

<a id="nd-033"></a>

### ND-033 — Büyüyen koleksiyonların sınırlandırılması

| Alan | Değer |
|---|---|
| Kategori | Performans |
| Öncelik | P2 |
| Durum | Analiz gerekli |
| Kaynak audit ID'leri | AUD1-006 |
| Problem / özellik | Yorum, kullanıcı ve bazı katalog okumaları sınırsız. |
| Beklenen sonuç | Veri hacmi arttığında sınırlı ve kullanılabilir koleksiyon okuma sözleşmeleri. |
| Temel kabul kriterleri | Temsilî hacim ölçülür; gerekli pagination/arama API ve UI'da birlikte uygulanır; ND-011 korunur. |
| Bağımlılıklar | ND-056 ölçüm yaklaşımı |
| Tahmini iş yükü | 1–3 kişi-gün |
| Öğrenilecek kavramlar | Projection, Pagination, Payload |
| Roadmap paketi | 6 |

<a id="nd-034"></a>

### ND-034 — Talep bulunabilirliği ve sorgu deneyimi

| Alan | Değer |
|---|---|
| Kategori | Ürün / performans |
| Öncelik | P2 |
| Durum | Kısmen tamamlandı — kategori filtresi 24.12.2026; kalan kapsam açık, Should Have |
| Kaynak audit ID'leri | AUD1-007,AUD3-008,AUD5-005 |
| Problem / özellik | Başlık araması her değişimde istek üretir; kategori API filtresinin UI eksikliği giderildi; maliyet ölçülmedi. |
| Beklenen sonuç | Kategoriye erişilebilen, ölçüme dayalı ve gereksiz istekleri azaltan arama deneyimi. |
| Temel kabul kriterleri | Kategori/query key/page reset doğrulanır; debounce veya uygula seçilir; index öncesi plan ölçülür; tarih/referans/kayıtlı görünüm ayrı onaylanır. |
| Bağımlılıklar | Gelişmiş referans için ND-061; ürün onayı |
| Tahmini iş yükü | 2–5 temel; 3–6 ek kapsam kişi-gün |
| Öğrenilecek kavramlar | Query Plan, Debounce, Query Key |
| Roadmap paketi | 6 |

Tamamlanan alt kapsam: üç listede kategori seçimi, query key, pagination reset ve kategori hata izolasyonu. 68f4684 → 88d9394, [PR #19](https://github.com/rabiaakdas/novadesk/pull/19); 18 yeni test, 120/120 hedefli ve kullanıcı bildirimiyle 7/7 manuel kabul. [Gün 18](../workdays/day-018.md).

Açık kalan kapsam: debounce/uygula kararı, gelişmiş arama ve ayrı onay gerektiren tarih/referans/kayıtlı görünüm; sorgu maliyeti ve performans değerlendirmesi. Bu alt teslim, kartın veya üç kaynak audit maddesinin bütünüyle kapandığı anlamına gelmez.

<a id="nd-035"></a>

### ND-035 — Request cancellation aktarımı

| Alan | Değer |
|---|---|
| Kategori | Kod kalitesi |
| Öncelik | P2 |
| Durum | Açık |
| Kaynak audit ID'leri | AUD1-008 |
| Problem / özellik | DB async işlemlerinde CancellationToken aktarımı sınırlı. |
| Beklenen sonuç | İptal edilen istemci işinin uygun sorgularda gereksiz çalışmayı sürdürmemesi. |
| Temel kabul kriterleri | Uygun sorgulara RequestAborted aktarılır; commit sınırları belgelenir; iptal tamamlanan işlemi geri alma sayılmaz. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 1–2 kişi-gün |
| Öğrenilecek kavramlar | CancellationToken, Async |
| Roadmap paketi | 3 |

<a id="nd-036"></a>

### ND-036 — Etiket ve ayar eşzamanlı düzenleme politikası

| Alan | Değer |
|---|---|
| Kategori | Veri bütünlüğü |
| Öncelik | P2 |
| Durum | Karar gerekli |
| Kaynak audit ID'leri | AUD1-009 |
| Problem / özellik | Etiket/firma ayarı düzenlemede Last Write Wins var. |
| Beklenen sonuç | Etiket/ayar düzenlemelerinde açık ve kullanıcıya anlaşılır concurrency politikası. |
| Temel kabul kriterleri | Version/ETag veya açık LWW kararı; iki istemci testi; talep version sözleşmesi korunur. |
| Bağımlılıklar | Ürün politikası kararı |
| Tahmini iş yükü | 1–2 kişi-gün |
| Öğrenilecek kavramlar | Optimistic Concurrency, ETag, Lost Update |
| Roadmap paketi | 2 |

<a id="nd-037"></a>

### ND-037 — Count/sayfa tutarlılığı ve offset sınırları

| Alan | Değer |
|---|---|
| Kategori | Performans / tutarlılık |
| Öncelik | P2 |
| Durum | Analiz gerekli |
| Kaynak audit ID'leri | AUD1-010 |
| Problem / özellik | Ortak snapshot garanti değil; büyük offset maliyeti ölçülmedi. |
| Beklenen sonuç | Belgelenmiş count/sayfa tutarlılığı ve ölçülmüş büyük sayfa sınırları. |
| Temel kabul kriterleri | Eşzamanlı değişim ve büyük sayfa ölçülür; snapshot/keyset yalnız gerekçeyle seçilir; boş sayfa davranışı korunur. |
| Bağımlılıklar | ND-046; ölçüm verisi |
| Tahmini iş yükü | 0,5–2 analiz; uygulama yeniden tahmin kişi-gün |
| Öğrenilecek kavramlar | Snapshot Consistency, Offset, Keyset |
| Roadmap paketi | 6 |

<a id="nd-038"></a>

### ND-038 — Modül sınırları ve küçük kod sadeleştirmeleri

| Alan | Değer |
|---|---|
| Kategori | Teknik borç |
| Öncelik | P3 |
| Durum | Açık |
| Kaynak audit ID'leri | AUD1-011,AUD1-012,AUD3-007 |
| Problem / özellik | Endpoint/DTO bağları, main↔component bağımlılıkları, sıkışık dosyalar ve kullanılmayan Roles.Staff var. |
| Beklenen sonuç | Davranışı koruyan, döngüsel bağımlılığı azaltılmış ve okunabilir modül sınırları. |
| Temel kabul kriterleri | Ortak UI modülü ve circular dependency düzeltmesi; kullanılmayan sabit doğrulanarak silinir; DTO geçişi sözleşmeyi bozmaz; assertion'lar daraltılır. |
| Bağımlılıklar | Davranış regresyonları |
| Tahmini iş yükü | 2–4 kişi-gün |
| Öğrenilecek kavramlar | Coupling, Cohesion, DTO, Type Narrowing |
| Roadmap paketi | 3 |

<a id="nd-039"></a>

### ND-039 — Proxy istemci IP ve rate limiting

| Alan | Değer |
|---|---|
| Kategori | Güvenlik / altyapı |
| Öncelik | P2 |
| Durum | Risk doğrulaması gerekli |
| Kaynak audit ID'leri | AUD2-001 |
| Problem / özellik | RemoteIP limiti proxy arkasında ortak kota oluşturabilir. |
| Beklenen sonuç | Güvenilen proxy arkasında doğru istemci kapsamlı ve spoof'a kapalı rate limiting. |
| Temel kabul kriterleri | Yalnız güvenilen proxy header'ları kabul edilir; spoof ve farklı istemci kotaları test edilir; limit gevşetilmez. |
| Bağımlılıklar | ND-049 topoloji kararı |
| Tahmini iş yükü | 1–2 kişi-gün |
| Öğrenilecek kavramlar | Forwarded Headers, Trust Boundary |
| Roadmap paketi | 2 |

<a id="nd-040"></a>

### ND-040 — Login response ve tarih runtime doğrulaması

| Alan | Değer |
|---|---|
| Kategori | Güvenlik / doğrulama |
| Öncelik | P2 |
| Durum | Açık |
| Kaynak audit ID'leri | AUD2-002 |
| Problem / özellik | Login response refresh kadar doğrulanmıyor; katı takvim doğrulaması açık. |
| Beklenen sonuç | Geçersiz login response ve takvim değerlerinin auth state'e girememesi. |
| Temel kabul kriterleri | Bozuk şema auth state'e girmez; geçersiz takvim tarihleri reddedilir; ND-019 ve scope korunur. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 0,5–1,5 kişi-gün |
| Öğrenilecek kavramlar | Runtime Type Guard, Calendar Validation |
| Roadmap paketi | 1 |

<a id="nd-041"></a>

### ND-041 — Identity lockout sonuçlarının ele alınması

| Alan | Değer |
|---|---|
| Kategori | Güvenlik |
| Öncelik | P2 |
| Durum | Risk doğrulaması gerekli |
| Kaynak audit ID'leri | AUD2-003 |
| Problem / özellik | AccessFailed/ResetAccessFailed IdentityResult kontrol edilmiyor. |
| Beklenen sonuç | Başarısız Identity yazmalarında belirsiz bırakılmayan lockout davranışı. |
| Temel kabul kriterleri | Başarısız yazma ve paralel giriş test edilir; lockout davranışı tanımlanır; hesap varlığı/credential sızmaz. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 1–2 kişi-gün |
| Öğrenilecek kavramlar | IdentityResult, Lockout, Concurrency |
| Roadmap paketi | 2 |

<a id="nd-042"></a>

### ND-042 — Güvenlik olayları ve yönetim audit görünümü

| Alan | Değer |
|---|---|
| Kategori | Güvenlik / ürün |
| Öncelik | P2 |
| Durum | Çekirdek açık; UI adayı — Should Have |
| Kaynak audit ID'leri | AUD2-004,AUD5-019 |
| Problem / özellik | TicketHistory sistem güvenlik/yönetim olaylarını kapsamaz. |
| Beklenen sonuç | Gizli veri taşımayan izlenebilir güvenlik/yönetim olayları; onaylanırsa güvenli Admin görünümü. |
| Temel kabul kriterleri | Olay sözleşmesi ve saklama politikası; token/parola/not içeriği kaydedilmez; tenant erişimi test edilir; Admin ekranı ayrıca onaylanır. |
| Bağımlılıklar | ND-056; saklama politikası; UI ürün onayı |
| Tahmini iş yükü | 2–3 kayıt; 3–5 UI kişi-gün |
| Öğrenilecek kavramlar | Security Logging, Audit Trail, Data Minimization |
| Roadmap paketi | 2 |

<a id="nd-043"></a>

### ND-043 — Talep detay taslaklarının izolasyonu

| Alan | Değer |
|---|---|
| Kategori | Hata düzeltme |
| Öncelik | P2 |
| Durum | Tamamlandı — 24.12.2026; [PR #18](https://github.com/rabiaakdas/novadesk/pull/18) |
| Kaynak audit ID'leri | AUD3-001,AUD3-002 |
| Problem / özellik | Route/refetch ve ortak mutation success taslakları yanlış temizleyebilir. |
| Beklenen sonuç | Taslakların doğru talebe/işleme bağlı kalması ve ilgisiz başarıyla silinmemesi. |
| Temel kabul kriterleri | Talep değişimi, yorum yazarken atama/durum işlemi ve version refetch test edilir; ND-016 scope korunur. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 1–2 kişi-gün |
| Öğrenilecek kavramlar | Component Identity, Draft State, Mutation |
| Roadmap paketi | 1 |

Teslim: talep/session taslak izolasyonu, işlem bazlı temizlik, başlangıç version koruması ve izin kaybında alan/submit engeli. 17. gün 14, 18. gün 9 olmak üzere 23 yeni test; 86/86 hedefli ve kullanıcı bildirimiyle 7/7 manuel kabul. a189273 → a7e7e27. [Gün 18 kanıtları](../workdays/day-018.md).

<a id="nd-044"></a>

### ND-044 — Pasif atanmış personelin doğru gösterimi

| Alan | Değer |
|---|---|
| Kategori | Hata düzeltme |
| Öncelik | P2 |
| Durum | Tamamlandı — 28.12.2026 kabul kapanışı |
| Kaynak audit ID'leri | AUD3-003 |
| Problem / özellik | Aktif katalogda ad yoksa atama mevcutken Atama bekliyor gösterilir. |
| Beklenen sonuç | Atanmış pasif personelin yanlışlıkla atanmamış gösterilmemesi. |
| Temel kabul kriterleri | Pasif atanmış kişi/atanmamış ayrılır; liste/detay tutarlı olur; gereksiz kullanıcı bilgisi açılmaz. |
| Bağımlılıklar | API gösterim verisi kararı |
| Tahmini iş yükü | 0,5–1 kişi-gün |
| Öğrenilecek kavramlar | Read Model, Fallback |
| Roadmap paketi | 1 |

Teslim: Mevcut atama ve uygunluk kataloğu ayrıldı; tenant kapsamlı assignee DTO ve pasif personel gösterimi korundu. 16 yeni test, 115/115 hedefli test; 25 Aralık geliştirmesi f9a0800 → 74571ef, PR #20. 7/7 manuel kabul ve inceleme 28 Aralıkta tamamlandı. CI ayrıca doğrulanmadı. [Gün 19](../workdays/day-019.md) · [Gün 20](../workdays/day-020.md).

<a id="nd-045"></a>

### ND-045 — Yardımcı sorgu hatalarının ayrılması

| Alan | Değer |
|---|---|
| Kategori | Dayanıklılık / UX |
| Öncelik | P2 |
| Durum | Tamamlandı — 28.12.2026 kabul kapanışı |
| Kaynak audit ID'leri | AUD3-004 |
| Problem / özellik | Kategori/personel sorgu hatası tüm detayı engelleyebilir. |
| Beklenen sonuç | Yardımcı servis hatasının erişilebilir ana talep içeriğini gereksiz engellememesi. |
| Temel kabul kriterleri | Ana içerik görünür; ilgili kontrol disabled/retry; Customer gereksiz bağımlılığı azaltılır. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 0,5–1 kişi-gün |
| Öğrenilecek kavramlar | Partial Failure, Conditional Fetching |
| Roadmap paketi | 6 |

Teslim: Ana ve yardımcı sorgular ayrıldı; alan bazlı retry, güvenli mutation engeli ve Customer agents koşulu eklendi. Cached agents duplicate option review düzeltmesi dahil 16 yeni test, 110/110 hedefli ve 6/6 kullanıcı bildirimiyle manuel kabul. 47cb59d → c95cf91, PR #21. CI ayrıca doğrulanmadı. [Gün 19](../workdays/day-019.md) · [Gün 20](../workdays/day-020.md).

<a id="nd-046"></a>

### ND-046 — Bütün listelerde geçersiz sayfa yönetimi

| Alan | Değer |
|---|---|
| Kategori | Hata düzeltme |
| Öncelik | P2 |
| Durum | Açık |
| Kaynak audit ID'leri | AUD3-005 |
| Problem / özellik | Sayfa düzeltme yalnız takip listesinde. |
| Beklenen sonuç | Normal ve kişisel listelerde kullanıcıyı boş/geçersiz sayfada bırakmayan davranış. |
| Temel kabul kriterleri | Normal/Taleplerim son sayfa kaybı, filtre değişimi ve total=0 test edilir; refetch döngüsü olmaz. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 0,5–1 kişi-gün |
| Öğrenilecek kavramlar | Pagination, State Reconciliation |
| Roadmap paketi | 1 |

<a id="nd-047"></a>

### ND-047 — Mobil navigasyon ve erişilebilirlik

| Alan | Değer |
|---|---|
| Kategori | Erişilebilirlik |
| Öncelik | P2 |
| Durum | Açık doğrulama |
| Kaynak audit ID'leri | AUD3-006 |
| Problem / özellik | Gizli menü focus/Escape/ARIA ve ekran okuyucu doğrulaması eksik. |
| Beklenen sonuç | Klavye ve yardımcı teknolojiyle doğrulanmış mobil navigasyon. |
| Temel kabul kriterleri | Gizli menü focus almaz; aç/kapat odak ve aria-expanded tutarlı; klavye/zoom/kontrast/ekran okuyucu kanıtı alınır. |
| Bağımlılıklar | Tarayıcı ve yardımcı teknoloji erişimi |
| Tahmini iş yükü | 1–3 kişi-gün |
| Öğrenilecek kavramlar | Focus, ARIA, Screen Reader |
| Roadmap paketi | 6 |

<a id="nd-048"></a>

### ND-048 — Etiket işlemlerinde hedefli invalidation

| Alan | Değer |
|---|---|
| Kategori | Teknik borç |
| Öncelik | P3 |
| Durum | Açık |
| Kaynak audit ID'leri | AUD3-009 |
| Problem / özellik | Her etiket işlemi geniş sorgu gruplarını invalidate ediyor. |
| Beklenen sonuç | Yalnız gerçekten etkilenen sorguların güncel tutulması. |
| Temel kabul kriterleri | Ad ve talep etiketi değişimi ayrılır; gerekli görünüm güncel kalır; gereksiz history/options yenileme önlenir; ND-016 korunur. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 0,5–1 kişi-gün |
| Öğrenilecek kavramlar | Targeted Invalidation, Query Prefix |
| Roadmap paketi | 3 |

<a id="nd-049"></a>

### ND-049 — Production dağıtımı ve geri dönüş

| Alan | Değer |
|---|---|
| Kategori | DevOps |
| Öncelik | P1 |
| Durum | Production kapısı — açık |
| Kaynak audit ID'leri | AUD4-001 |
| Problem / özellik | Development Compose release/rollback stratejisi değil. |
| Beklenen sonuç | Tekrarlanabilir, kontrollü migration içeren ve geri dönüşü kanıtlanmış production teslimi. |
| Temel kabul kriterleri | Production config/TLS/secret/seed ayrımı; immutable artifact; ayrı migration; veri uyumlu rollback/runbook; staging provası. |
| Bağımlılıklar | ND-050,051,054,055,056; ND-039 |
| Tahmini iş yükü | 3–5 kişi-gün |
| Öğrenilecek kavramlar | Release, Deployment, Rollback |
| Roadmap paketi | 8 |

<a id="nd-050"></a>

### ND-050 — Migration/runtime DB yetki ayrımı

| Alan | Değer |
|---|---|
| Kategori | Güvenlik / DB |
| Öncelik | P1 |
| Durum | Production kapısı — açık |
| Kaynak audit ID'leri | AUD4-002 |
| Problem / özellik | Bootstrap/runtime aynı DB hesabı; canlı yetkiler sorgulanmadı. |
| Beklenen sonuç | Uygulamanın gereksiz şema/yönetim yetkileri olmadan çalışması. |
| Temel kabul kriterleri | Migration owner ayrı; runtime DDL/rol yönetemez; gerekli DML çalışır; test trigger yetkisi production'a taşınmaz. |
| Bağımlılıklar | Production erişim matrisi |
| Tahmini iş yükü | 1–2 kişi-gün |
| Öğrenilecek kavramlar | Least Privilege, DB Role, DDL/DML |
| Roadmap paketi | 8 |

<a id="nd-051"></a>

### ND-051 — Tam backup/restore ve DR provası

| Alan | Değer |
|---|---|
| Kategori | Operasyon |
| Öncelik | P1 |
| Durum | Production kapısı — açık |
| Kaynak audit ID'leri | AUD4-003 |
| Problem / özellik | Arşiv listelemek tam restore değil. |
| Beklenen sonuç | Verinin hedef süre/kayıp sınırları içinde geri yüklenebildiğine dair gerçek kanıt. |
| Temel kabul kriterleri | İzole DB restore; kritik veri/ilişki doğrulama; RPO/RTO, şifreleme, retention, off-host ve runbook; mevcut DB silinmez. |
| Bağımlılıklar | İzole prova ortamı |
| Tahmini iş yükü | 2–3 kişi-gün |
| Öğrenilecek kavramlar | Backup, Restore, RPO, RTO |
| Roadmap paketi | 8 |

<a id="nd-052"></a>

### ND-052 — DB test fixture ve concurrency deterministikliği

| Alan | Değer |
|---|---|
| Kategori | Test |
| Öncelik | P2 |
| Durum | Açık |
| Kaynak audit ID'leri | AUD4-004,AUD4-005 |
| Problem / özellik | Eski gruplarda sabit trigger adları, cleanup riski ve gevşek wait/sleep var. |
| Beklenen sonuç | Paralel veya başarısız testlerin birbirini/veritabanını kirletmediği deterministik testler. |
| Temel kabul kriterleri | Run bazlı adlar, fixture kapsamı, nested finally, lock chain/barrier; production hedef engeli; düzeltilmiş ND-025 korunur. |
| Bağımlılıklar | Yok |
| Tahmini iş yükü | 2–4 kişi-gün |
| Öğrenilecek kavramlar | Fixture Isolation, Barrier, Cleanup |
| Roadmap paketi | 7 |

<a id="nd-053"></a>

### ND-053 — CI frontend proxy kabul kapsamı

| Alan | Değer |
|---|---|
| Kategori | Test / DevOps |
| Öncelik | P2 |
| Durum | Açık |
| Kaynak audit ID'leri | AUD4-006 |
| Problem / özellik | CI smoke backend'e doğrudan gider; root health proxy API'yi kanıtlamaz. |
| Beklenen sonuç | CI'da frontend proxy üzerinden gerçek API erişiminin ayrıca kanıtlanması. |
| Temel kabul kriterleri | Login/korumalı API frontend origin üzerinden doğrulanır; backend smoke korunur; browser cookie testi olduğu iddia edilmez. |
| Bağımlılıklar | CI stack |
| Tahmini iş yükü | 0,5–1 kişi-gün |
| Öğrenilecek kavramlar | Reverse Proxy, Acceptance Test |
| Roadmap paketi | 7 |

<a id="nd-054"></a>

### ND-054 — Tekrarlanabilir toolchain/image girdileri

| Alan | Değer |
|---|---|
| Kategori | DevOps |
| Öncelik | P2 |
| Durum | Açık |
| Kaynak audit ID'leri | AUD4-007 |
| Problem / özellik | Mutable girdiler ve NuGet lock eksikliği. |
| Beklenen sonuç | Güncelleme politikası bulunan tekrarlanabilir build girdileri. |
| Temel kabul kriterleri | Digest/SHA/locked restore kararı; güvenlik yamaları için güncelleme süreci; sabitleme bakım engeli olmaz. |
| Bağımlılıklar | ND-055 bakım politikası |
| Tahmini iş yükü | 1–2 kişi-gün |
| Öğrenilecek kavramlar | Pinning, Digest, Lock File |
| Roadmap paketi | 7 |

<a id="nd-055"></a>

### ND-055 — CI bağımlılık ve image güvenlik kapıları

| Alan | Değer |
|---|---|
| Kategori | Güvenlik / DevOps |
| Öncelik | P2 |
| Durum | Açık |
| Kaynak audit ID'leri | AUD4-008 |
| Problem / özellik | Restore audit var; kapsamlı rapor/image gate açık değil. |
| Beklenen sonuç | Kapsamı ve kabul eşiği belli, raporlanabilir güvenlik tarama kapıları. |
| Temel kabul kriterleri | Direct/transitive NuGet, npm/image kapsamı, eşik ve artifact; audit/TreatWarningsAsErrors korunur; CVE ancak tarama sonrası raporlanır. |
| Bağımlılıklar | ND-054; araç seçimi |
| Tahmini iş yükü | 1–2 kişi-gün |
| Öğrenilecek kavramlar | Vulnerability Audit, Severity Gate |
| Roadmap paketi | 7 |

<a id="nd-056"></a>

### ND-056 — Operasyonel görünürlük ve kapasite/lifecycle

| Alan | Değer |
|---|---|
| Kategori | Operasyon |
| Öncelik | P2 |
| Durum | Açık; production kapısı kapsamı var |
| Kaynak audit ID'leri | AUD4-009 |
| Problem / özellik | Health var; alarm, yük, log rotation ve shutdown kanıtı eksik. |
| Beklenen sonuç | Arıza, kapasite ve kapanış davranışı izlenebilen operasyonel hizmet. |
| Temel kabul kriterleri | SLO/alarmlar, retention/resource limit, temsilî yük ve shutdown provası; framework shutdown yok sayılmaz; ölçümsüz kazanç iddia edilmez. |
| Bağımlılıklar | ND-049 topoloji; ND-042 olay sözleşmesi |
| Tahmini iş yükü | 2–4 temel; yük kapsamı yeniden tahmin kişi-gün |
| Öğrenilecek kavramlar | Observability, Load Test, Graceful Shutdown |
| Roadmap paketi | 8 |

<a id="nd-057"></a>

### ND-057 — Dashboard metrik ifadelerinin doğruluğu

| Alan | Değer |
|---|---|
| Kategori | Ürün hatası |
| Öncelik | P2 |
| Durum | Tamamlandı — 29.12.2026; PR #22 main geçmişinde doğrulandı |
| Kaynak audit ID'leri | AUD5-001 |
| Problem / özellik | Open ilk yanıtı bekleyen, tarihsiz sayım bugünkü görünüm diye sunuluyor. |
| Beklenen sonuç | Dashboard metinlerinin gerçekte hesaplanan sayaçları doğru anlatması. |
| Temel kabul kriterleri | Metin gerçek ölçüyü anlatır; yeni ilk yanıt metriği ayrı onay olmadan eklenmez. |
| Bağımlılıklar | Ürün metni onayı |
| Tahmini iş yükü | 0,5–1 kişi-gün |
| Öğrenilecek kavramlar | Metric Definition, Product Semantics |
| Roadmap paketi | 1 |

Teslim: hesaplama hatası bulunmadı; beş Dashboard metni güncellendi. Backend/API, kapsam ve sayaçlar korundu. 6 yeni test, 54/54 hedefli; kullanıcı bildirimiyle 4/4 manuel kabul ve code review onayı. 13cb6b7 → 9579996, [PR #22](https://github.com/rabiaakdas/novadesk/pull/22). CI ayrıca doğrulanmadı. [Gün 21](../workdays/day-021.md).

<a id="nd-058"></a>

### ND-058 — Kontrollü tenant onboarding

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P2 |
| Durum | Ürün adayı — Must Have |
| Kaynak audit ID'leri | AUD5-002 |
| Problem / özellik | Firma oluşturma seed dışında ürünleşmemiş. |
| Beklenen sonuç | Seed'e bağımlı olmayan, yetkili ve kontrollü ilk firma kurulumu. |
| Temel kabul kriterleri | Firma/ilk Admin/kategori kurulumunda tenant, slug, hata rollback ve güvenli hesap teslimi; self-service portal zorunlu değil. |
| Bağımlılıklar | Ürün onayı; ND-049,059 |
| Tahmini iş yükü | 4–7 kişi-gün |
| Öğrenilecek kavramlar | Tenant Provisioning, Onboarding |
| Roadmap paketi | 4 |

<a id="nd-059"></a>

### ND-059 — Kullanıcı daveti ve hesap kurtarma

| Alan | Değer |
|---|---|
| Kategori | Ürün / güvenlik |
| Öncelik | P2 |
| Durum | Ürün adayı — Must Have |
| Kaynak audit ID'leri | AUD5-003 |
| Problem / özellik | Admin başlangıç parolası belirliyor; unutulan parola akışı yok. |
| Beklenen sonuç | Admin'in parola paylaşmasına dayanmayan güvenli davet ve kurtarma akışı. |
| Temel kabul kriterleri | Süreli tek kullanımlık kanıt, güvenli teslim, genel hata mesajı ve replay reddi; mevcut auth korunur. |
| Bağımlılıklar | Ürün onayı; teslim kanalı, e-posta seçilirse ND-067 |
| Tahmini iş yükü | 5–8 kişi-gün |
| Öğrenilecek kavramlar | Invitation, Account Recovery |
| Roadmap paketi | 4 |

<a id="nd-060"></a>

### ND-060 — Tenant kategori yönetimi

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P2 |
| Durum | Ürün adayı — Should Have |
| Kaynak audit ID'leri | AUD5-004 |
| Problem / özellik | Zorunlu kategori seed'den; Admin yönetimi yok. |
| Beklenen sonuç | Admin'in tenant kategorilerini geçmiş ilişkilerini bozmadan yönetebilmesi. |
| Temel kabul kriterleri | Oluştur/adlandır/pasifleştir; tenant yetkisi, benzersizlik ve kullanılan kayıt/geçmiş koruması test edilir. |
| Bağımlılıklar | Ürün onayı |
| Tahmini iş yükü | 3–5 kişi-gün |
| Öğrenilecek kavramlar | Reference Data, Soft Deactivation |
| Roadmap paketi | 4 |

<a id="nd-061"></a>

### ND-061 — Güvenilir talep referansı

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P2 |
| Durum | Ürün adayı — Should Have |
| Kaynak audit ID'leri | AUD5-006 |
| Problem / özellik | Altı GUID karakteri benzersiz iş numarası garanti etmez. |
| Beklenen sonuç | Kullanıcıların güvenilir bağlantı veya onaylı benzersiz referansla talebi paylaşabilmesi. |
| Temel kabul kriterleri | Önce link kopyalama; numara seçilirse tenant unique üretim/arama/geçiş testi; gerçek çakışma olmuş gibi sunulmaz. |
| Bağımlılıklar | Ürün onayı; numara politikası |
| Tahmini iş yükü | 0,5–1 link; 2–4 numara kişi-gün |
| Öğrenilecek kavramlar | Business Identifier, Uniqueness |
| Roadmap paketi | 4 |

<a id="nd-062"></a>

### ND-062 — Uygulama içi bildirim ve okunmamış durumu

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P2 |
| Durum | Ürün adayı — Should Have |
| Kaynak audit ID'leri | AUD5-007 |
| Problem / özellik | Watchlist var, olay bildirimi yok. |
| Beklenen sonuç | Kullanıcının yetkili olduğu önemli talep değişikliklerinden haberdar olması. |
| Temel kabul kriterleri | Yorum/atama/çözüm alıcı matrisi, okundu bilgisi, tenant testleri; özel not varlığı/içeriği Customer'a sızmaz. |
| Bağımlılıklar | Ürün onayı; olay ve saklama sözleşmesi |
| Tahmini iş yükü | 5–8 kişi-gün |
| Öğrenilecek kavramlar | Notification, Read Receipt, Event |
| Roadmap paketi | 4 |

<a id="nd-063"></a>

### ND-063 — Güvenli dosya ve ekran görüntüsü ekleri

| Alan | Değer |
|---|---|
| Kategori | Ürün / güvenlik |
| Öncelik | P2 |
| Durum | Ürün adayı — Should Have |
| Kaynak audit ID'leri | AUD5-008 |
| Problem / özellik | Talep/yorum metinle sınırlı. |
| Beklenen sonuç | Sorun kanıtlarının tenant izolasyonunu koruyarak eklenmesi ve indirilmesi. |
| Temel kabul kriterleri | Tür/boyut/kota, zararlı içerik, yetkili indirme ve retention; tenant negatif testleri. |
| Bağımlılıklar | Ürün onayı; storage ve güvenlik politikası |
| Tahmini iş yükü | 7–12 kişi-gün |
| Öğrenilecek kavramlar | Object Storage, Content Validation, Quota |
| Roadmap paketi | 4 |

<a id="nd-064"></a>

### ND-064 — Çözüm açıklaması ve kapanış politikası

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P2 |
| Durum | Ürün adayı — Should Have |
| Kaynak audit ID'leri | AUD5-009 |
| Problem / özellik | Çözümde atama zorunlu; çözüm özeti/teyit zorunlu değil. |
| Beklenen sonuç | Çözümün nedenini ve kapanış beklentisini anlaşılır kılan onaylı süreç. |
| Temel kabul kriterleri | Özet gereksinimi kararlaştırılır; Closed yeniden açma kendiliğinden eklenmez; geçmiş/eski kayıt uyumluluğu korunur. |
| Bağımlılıklar | Product Owner kararı |
| Tahmini iş yükü | 3–5 kişi-gün |
| Öğrenilecek kavramlar | Workflow, Resolution, Compatibility |
| Roadmap paketi | 4 |

<a id="nd-065"></a>

### ND-065 — Dönemsel operasyon raporları

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P2 |
| Durum | Ürün adayı — Should Have |
| Kaynak audit ID'leri | AUD5-010 |
| Problem / özellik | Dashboard anlık sayım; eğilim/iş yaşı yok. |
| Beklenen sonuç | Süre tanımları açık, tarih aralıklı operasyon görünümü. |
| Temel kabul kriterleri | Tarih aralığı, yeniden açılmanın süreye etkisi ve tenant yetkisi tanımlanır; mevcut tarihler SLA sayılmaz. |
| Bağımlılıklar | Ürün onayı; ND-057,034 |
| Tahmini iş yükü | 4–7 kişi-gün |
| Öğrenilecek kavramlar | Aggregation, Time Series, Metrics |
| Roadmap paketi | 4 |

<a id="nd-066"></a>

### ND-066 — Filtrelenmiş CSV dışa aktarma

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P3 |
| Durum | Opsiyonel — Could Have |
| Kaynak audit ID'leri | AUD5-011 |
| Problem / özellik | Export yok. |
| Beklenen sonuç | Yetki ve veri paylaşım sınırlarını koruyan sınırlı CSV çıktısı. |
| Temel kabul kriterleri | Filtre/rol korunur; formül enjeksiyonu ve hacim sınırı; hassas alanlar hariç; Excel ayrıca onaylanır. |
| Bağımlılıklar | Ürün onayı; paylaşım politikası |
| Tahmini iş yükü | 2–4 kişi-gün |
| Öğrenilecek kavramlar | CSV, Formula Injection |
| Roadmap paketi | 5 |

<a id="nd-067"></a>

### ND-067 — E-posta olay bildirimleri

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P3 |
| Durum | Opsiyonel — Could Have |
| Kaynak audit ID'leri | AUD5-012 |
| Problem / özellik | Destek adresi gönderim altyapısı değil. |
| Beklenen sonuç | Tercihlere ve teslim politikasına uygun güvenilir olay e-postaları. |
| Temel kabul kriterleri | Alıcı, tercih, tekrar teslim ve failure politikası; özel not sızıntısı engeli; teslim durumu izlenir. |
| Bağımlılıklar | Ürün onayı; sağlayıcı; ND-062 alıcı sözleşmesi |
| Tahmini iş yükü | 5–9 kişi-gün |
| Öğrenilecek kavramlar | Outbox, Delivery, Idempotency |
| Roadmap paketi | 5 |

<a id="nd-068"></a>

### ND-068 — Gerçek zamanlı talep güncellemeleri

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P3 |
| Durum | Opsiyonel — Could Have |
| Kaynak audit ID'leri | AUD5-013 |
| Problem / özellik | Refetch var; server push yok. |
| Beklenen sonuç | Kanıtlanmış ekip ihtiyacına uygun güncel talep görünümü. |
| Temel kabul kriterleri | Önce polling/ihtiyaç/yük; push seçilirse tenant abonelik/reconnect; BroadcastChannel sunucu push'u sayılmaz. |
| Bağımlılıklar | Ürün onayı; ND-056 |
| Tahmini iş yükü | 2–3 polling; 5–8 push kişi-gün |
| Öğrenilecek kavramlar | Polling, SignalR, Subscription |
| Roadmap paketi | 5 |

<a id="nd-069"></a>

### ND-069 — SLA ve escalation

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P3 |
| Durum | Opsiyonel — Could Have |
| Kaynak audit ID'leri | AUD5-014 |
| Problem / özellik | Takvim/deadline/ihlal politikası yok. |
| Beklenen sonuç | Yalnız sözleşme ihtiyacı varsa ölçülebilir SLA ve kontrollü escalation. |
| Temel kabul kriterleri | Çalışma saati, duraklama, ilk yanıt, yeniden açma ve ihlal alıcısı tanımlanır; zaman sınırları test edilir. |
| Bağımlılıklar | Müşteri sözleşmesi; ND-062/067; scheduler kararı |
| Tahmini iş yükü | 10–18 kişi-gün |
| Öğrenilecek kavramlar | SLA, Business Calendar, Escalation |
| Roadmap paketi | 5 |

<a id="nd-070"></a>

### ND-070 — Toplu devir ve basit otomatik atama

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P3 |
| Durum | Opsiyonel — Could Have |
| Kaynak audit ID'leri | AUD5-015 |
| Problem / özellik | Tek tek devir; otomatik atama yok. |
| Beklenen sonuç | Personel değişiminde daha az adımlı, güvenli devir; gerekirse basit atama kuralı. |
| Temel kabul kriterleri | Önce devir sonra kategori kuralı; kısmi hata/version/tenant/aktif personel testi; sessiz overwrite yok. |
| Bağımlılıklar | Ürün onayı; ND-029 |
| Tahmini iş yükü | 3–5 devir; 4–7 kural kişi-gün |
| Öğrenilecek kavramlar | Bulk Operation, Rule, Partial Failure |
| Roadmap paketi | 5 |

<a id="nd-071"></a>

### ND-071 — Hazır yanıt şablonları

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P3 |
| Durum | Opsiyonel — Could Have |
| Kaynak audit ID'leri | AUD5-016 |
| Problem / özellik | Şablon kataloğu yok. |
| Beklenen sonuç | Tekrarlanan yanıtları hızlandıran, gönderimi kullanıcıya bırakan şablonlar. |
| Temel kabul kriterleri | Tenant yönetim yetkisi; editöre kontrollü ekleme; otomatik gönderim yok; draft ve düz metin render korunur. |
| Bağımlılıklar | Ürün onayı; ND-043 |
| Tahmini iş yükü | 2–4 kişi-gün |
| Öğrenilecek kavramlar | Template, Draft State |
| Roadmap paketi | 5 |

<a id="nd-072"></a>

### ND-072 — Bilgi bankası ve SSS

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P3 |
| Durum | Opsiyonel — Could Have |
| Kaynak audit ID'leri | AUD5-017 |
| Problem / özellik | Yayınlanmış çözüm alanı yok. |
| Beklenen sonuç | Sahibi ve yayın kuralları belli müşteri bilgi kaynağı. |
| Temel kabul kriterleri | İçerik sahibi/yayın yetkisi/görünürlük; özel notlardan otomatik yayın yok. |
| Bağımlılıklar | Ürün onayı; içerik sahibi |
| Tahmini iş yükü | 5–9 kişi-gün |
| Öğrenilecek kavramlar | Knowledge Base, Publishing |
| Roadmap paketi | 5 |

<a id="nd-073"></a>

### ND-073 — Çözüm sonrası memnuniyet anketi

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P3 |
| Durum | Opsiyonel — Could Have |
| Kaynak audit ID'leri | AUD5-018 |
| Problem / özellik | Anket yok. |
| Beklenen sonuç | Yeterli hacimde çözüm deneyimi hakkında sınırlı müşteri geri bildirimi. |
| Temel kabul kriterleri | Doğru Customer, tek değerlendirme, isteğe bağlı açıklama ve rapor kapsamı test edilir. |
| Bağımlılıklar | Ürün onayı; yeterli hacim; ND-064 |
| Tahmini iş yükü | 3–5 kişi-gün |
| Öğrenilecek kavramlar | CSAT, Feedback, Uniqueness |
| Roadmap paketi | 5 |

<a id="nd-074"></a>

### ND-074 — Profil ve yardım bilgilerinin tamamlanması

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P3 |
| Durum | Opsiyonel — Could Have |
| Kaynak audit ID'leri | AUD5-020 |
| Problem / özellik | Profil salt okunur; destek e-postası ayarlar dışında tüketilmiyor. |
| Beklenen sonuç | Ulaşılabilir yardım adresi ve ihtiyaç varsa doğrulanmış profil değişikliği. |
| Temel kabul kriterleri | Önce doğru tenant yardım adresi; profil seçilirse e-posta doğrulama/stamp politikası. |
| Bağımlılıklar | Ürün onayı; gelişmiş hesap için ND-059 |
| Tahmini iş yükü | 0,5 yardım; 3–5 profil kişi-gün |
| Öğrenilecek kavramlar | Profile, Verification, Tenant Context |
| Roadmap paketi | 4 |

<a id="nd-075"></a>

### ND-075 — Özelleştirilebilir rol ve izinler

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P3 |
| Durum | Ertelendi — Won't Have Now |
| Kaynak audit ID'leri | AUD5-021 |
| Problem / özellik | Üç rol mevcut ihtiyacı karşılıyor. |
| Beklenen sonuç | Somut ihtiyaç doğana kadar mevcut sade RBAC'ın korunması. |
| Temel kabul kriterleri | Yalnız onaylı yeni yetki matrisiyle açılır; negatif tenant/privilege testleri ve geçiş planı zorunlu. |
| Bağımlılıklar | Somut müşteri ihtiyacı |
| Tahmini iş yükü | 10–20+ kapsam açılırsa kişi-gün |
| Öğrenilecek kavramlar | Permission Model, RBAC |
| Roadmap paketi | 5 |

<a id="nd-076"></a>

### ND-076 — Dil ve tema tercihleri

| Alan | Değer |
|---|---|
| Kategori | Ürün |
| Öncelik | P3 |
| Durum | Opsiyonel — Could Have |
| Kaynak audit ID'leri | AUD5-022 |
| Problem / özellik | Türkçe ve tek tema var. |
| Beklenen sonuç | İhtiyaç halinde tutarlı locale/çeviri ve erişilebilir tema tercihi. |
| Temel kabul kriterleri | İkinci dilde locale/fallback/çeviri; temada kontrast; erişilebilirlik düzeltmeleri temaya bağlanmaz. |
| Bağımlılıklar | Ürün onayı; ND-047 |
| Tahmini iş yükü | 4–8 dil; 2–3 tema kişi-gün |
| Öğrenilecek kavramlar | Internationalization, Locale, Design Tokens |
| Roadmap paketi | 5 |

## Önceki borçların korunması

- Circular dependency ve okunabilirlik: ND-038.
- Offset/snapshot: ND-037; sınırsız koleksiyonlar ND-033.
- Etiket/ayar Last Write Wins: ND-036; karar verilmeden davranış değişmez.
- Tam backup/restore: ND-051; arşiv listelemek bu sınırı kapatmaz.
- Ekran okuyucu/klavye: ND-047; gerçek cookie yarışları ND-024.
- Yük testi, operasyon, production: ND-056 ve ND-049.
- Sentetik test verileri: ND-052; mevcut kullanıcı verilerini temizleme yetkisi verilmez.
- Not commit sonrası hata: ND-032; sayfa boyutu sabiti tekrarları ND-038 içinde küçük bakım olarak değerlendirilir.
- ESLint/esbuild: ND-008; SDK/runtime: ND-021.
- Katı takvim doğrulaması: ND-040; timeout/recovery/cross-tab refresh: ND-022/023/027.
- Sunucuya ulaşmış mutation oturum değişince geri alınmaz; tamamlanmış ND-015–019 bunun garantisi değildir.
- ND-011 varsayılan detay history sözleşmesini korur; frontend includeHistory=false optimizasyonu tamamlanmıştır.

[Audit özeti](../audits/audit-summary.md) · [Roadmap](development-roadmap.md) · [README](../../README.md).
