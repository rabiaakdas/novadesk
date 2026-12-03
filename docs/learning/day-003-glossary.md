# İş günü 003 — Teknik kavramlar sözlüğü

Tarih: 3 Aralık 2026. Bu sözlük [günlük rapora](../workdays/day-003.md), mevcut backend/frontend kaynaklarına, migration ve test scriptlerine dayanır. Erişilemeyen EDU-001/REV-001 konuşmalarının tamamı incelenmiş gibi sunulmaz. Kavram listesi bağımsız uygulama ustalığının kanıtı değildir.

**Pekiştirme:** terim önceki iki günün sözlük tablolarında aynı İngilizce başlıkla bulunur. **Yeni odak:** önceki tablolarda ayrı aynı adlı satır bulunmaz; üçüncü günün somut kapsamıyla ilişkilidir. Bu ayrım kişinin terimi hayatında ilk kez öğrendiği iddiası değildir. CD, Accessibility ve teknik borç gibi sınırlara ilişkin maddeler tamamlanmış geliştirme sayılmaz.

[Birinci gün sözlüğü](day-001-glossary.md) · [İkinci gün sözlüğü](day-002-glossary.md)

## 1. Gereksinim analizi

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Requirement | Gereksinim | Ürünün sağlaması beklenen davranış. | Customer katalog yönetemez; erişebildiği talebin etiketlerini okur. | Pekiştirme |
| Acceptance Criteria | Kabul kriterleri | Tamamlanmayı sınanabilir koşullara dönüştürür. | No-op isteğinde Version ve history değişmemelidir. | Pekiştirme |
| Scope | İş kapsamı | Bir aşamada değiştirilecek alanların sınırıdır. | Backend ve frontend ayrı commit ve doğrulamalarla geliştirildi. | Pekiştirme |
| Backward Compatibility | Geriye dönük uyumluluk | Yeni sürümün eski veri ve tüketicileri desteklemesidir. | Field bilgisi olmayan geçmiş Detail üzerinden gösterilir. | Yeni odak |
| Additive Change | Eklemeli değişiklik | Mevcut alanları kaldırmadan yeni alan eklemektir. | Detay response köküne tags eklendi. | Yeni odak |

## 2. Backend geliştirme

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Endpoint | Uç nokta | Bir HTTP işlemini karşılayan uygulama girişidir. | PUT /api/tickets/{id}/tags hedef kümeyi kabul eder. | Pekiştirme |
| DTO | Veri aktarım nesnesi | İsteğin beklenen alanlarını tanımlar. | TicketTagsRequest tagIds ve version taşır; actor istemciden alınmaz. | Pekiştirme |
| Validation | Doğrulama | Girdinin biçim ve iş sınırlarını kontrol eder. | Null liste, duplicate ID ve 20 üstü etiket reddedilir. | Pekiştirme |
| Normalization | Normalleştirme | Karşılaştırılacak girdiyi tutarlı biçime getirir. | Tag adı Trim ve ToUpperInvariant ile normalize edilir. | Yeni odak |
| No-op | Değişiklik üretmeyen işlem | Geçerli istek mevcut durumla aynıysa yazma yapmamaktır. | Aynı etiket kümesi version/history güncellemez; yetki kontrolü yine yapılır. | Yeni odak |

## 3. Veri modelleme

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Entity | Varlık | Kalıcı veriyi temsil eden domain modelidir. | Tag ad ve oluşturma tarihini taşır. | Pekiştirme |
| Many-to-Many | Çoka çok ilişki | Bir varlığın karşı tarafta birden fazla kayda bağlanabilmesidir. | Bir talebin birçok etiketi, etiketin birçok talebi olabilir. | Yeni odak |
| Explicit Join Entity | Açık ilişki varlığı | İlişkiyi ayrı ve yapılandırılabilir modelle temsil eder. | TicketTag tenant ve iki uç kimliğini tutar. | Yeni odak |
| Composite Primary Key | Bileşik birincil anahtar | Birden fazla kolon birlikte satır kimliğini belirler. | TicketTag: TenantId, TicketId, TagId. | Yeni odak |
| Nullable Reference Types | Null olabilir başvuru tipleri | C# tiplerinde null olasılığını ifade eder. | Eski TicketHistory Field/OldValue/NewValue değerleri nullable'dır. | Pekiştirme |

## 4. İlişkisel veritabanı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Composite Foreign Key | Bileşik yabancı anahtar | İlişkiyi birden fazla kolon üzerinden sınırlar. | TicketTag hem Ticket hem Tag için TenantId ve Id eşleşmesini gerektirir. | Pekiştirme |
| Alternate Key | Alternatif anahtar | Primary key dışında FK hedefi olabilen eşsiz anahtardır. | Tag için TenantId ve Id alternate key kullanılır. | Pekiştirme |
| Unique Constraint | Benzersizlik kısıtı | Aynı anahtarın tekrarlanmasını veritabanında engeller. | Tenant ve NormalizedName unique index ile duplicate ad engellenir. | Pekiştirme |
| Composite Index | Bileşik indeks | Birden fazla kolona göre erişimi destekler. | TenantId, TagId, TicketId indeksinin öneki etiket filtrelemesini destekler. | Pekiştirme |
| DeleteBehavior.Restrict | Silme kısıtlaması | Referans varken bağlı kaydın silinmesini engeller. | Kullanımdaki etiket silinemez; yarışlarda DB bütünlüğü korunur. | Pekiştirme |
| Referential Integrity | Referans bütünlüğü | İlişkilerin var olan ve uygun kayıtlara bağlanmasıdır. | Başka tenant etiketiyle TicketTag oluşturma composite FK tarafından reddedilir. | Pekiştirme |

## 5. EF Core ve migration

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Migration | Şema geçişi | Model değişikliğini sürümlü veritabanı adımlarına çevirir. | DetailedTicketHistory kolon, TicketTagging tablo ekler. | Pekiştirme |
| Model Snapshot | Model anlık görüntüsü | Son migration'ın EF model tanımını tutar. | Has-pending-model-changes kontrolüyle kaynak model uyumu sınandı. | Pekiştirme |
| Change Tracker | Değişiklik izleyici | EF entity durumlarını ve değişen alanları izler. | Yalnızca set difference ilişkileri Added/Deleted olur. | Pekiştirme |
| SaveChangesAsync | Asenkron değişiklik kaydı | İzlenen değişiklikleri veritabanına gönderir. | Ticket, TicketTag ve history aynı çağrıda kaydedilir. | Yeni odak |
| Projection | Alan seçimi | Response için gereken verileri seçer. | Etiketler yalnızca id ve name ile döner; gereksiz entity alanları taşınmaz. | Pekiştirme |
| N+1 Query Problem | N artı bir sorgu problemi | Her liste satırı için ayrıca sorgu çalıştırma maliyetidir. | Etiketler liste projection'ına dahil edilir; döngü içinde ayrı API/DB sorgusu yoktur. | Yeni odak |

## 6. Audit Trail ve işlem geçmişi

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Audit Trail | İşlem izi | Kim, ne zaman, hangi değişikliği yaptı sorularına kayıt sağlar. | TicketHistory actor, tarih, action ve değişen alanları saklar; genel audit yönetim ekranı yoktur. | Yeni odak |
| Structured History | Yapılandırılmış geçmiş | Makine tarafından yorumlanabilir değişiklik alanlarıdır. | Field, OldValue, NewValue frontend gösterimini yönlendirir. | Yeni odak |
| Snapshot Value | İşlem anındaki değer | Geçmişi sonraki ad değişikliklerinden bağımsız tutar. | TagAdded eski etiket adını katalogdan tekrar çözmez. | Yeni odak |
| Data Minimization | Veri minimizasyonu | Gerekenden fazla içerik saklamamaktır. | Açıklama değişti bilgisi kaydedilir; eski/yeni açıklama metinleri kopyalanmaz. | Yeni odak |
| Fallback | Güvenli geri dönüş | Tanınmayan veride desteklenen eski davranışı kullanmaktır. | Geçersiz structured history orijinal Detail gösterimine döner. | Pekiştirme |

## 7. Multi-Tenancy ve güvenlik

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Tenant Isolation | Firma verisi izolasyonu | Bir firmanın diğerinin verisine erişmesini engeller. | Etiket CRUD ve filtreleme doğrulanmış tenant kapsamında çalışır. | Pekiştirme |
| Global Query Filter | Global sorgu filtresi | Entity okumalarına ortak kapsam koşulu ekler. | Tags ve TicketTags sorguları TenantId ile sınırlandırılır. | Pekiştirme |
| RBAC | Rol tabanlı erişim kontrolü | İşlem yetkisini kullanıcı rolüne göre belirler. | Admin katalog CRUD; SupportAgent talep etiketi yönetimi yapar. | Pekiştirme |
| Resource-Based Authorization | Kaynak tabanlı yetkilendirme | Belirli kayda erişimi değerlendirir. | TicketAccess tenant ve talep sahipliğini denetler. | Pekiştirme |
| Information Disclosure | Bilgi ifşası | Yetkisiz kişiye kaynak varlığını açığa çıkarmaktır. | Yabancı/bulunmayan etiket seçimi aynı genel hatayla reddedilir. | Pekiştirme |
| Defense in Depth | Katmanlı savunma | Birden fazla korumayı birlikte kullanır. | UI rol kontrolüne ek backend yetki, query filter, tenant write guard ve composite FK vardır. | Pekiştirme |

## 8. Transaction ve concurrency

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Transaction | İşlem birimi | Birlikte başarı veya başarısızlık gerektiren yazımları gruplar. | Ticket, ilişki ve history birlikte kaydedilir. | Pekiştirme |
| Atomicity | Bölünmezlik | İşlemin tamamının uygulanması veya geri alınmasıdır. | Commit hatasında ticket değişip history eksik kalmaz. | Pekiştirme |
| Rollback | Geri alma | Başarısız transaction'ın yazımlarını kaldırır. | Kontrollü PostgreSQL hata testi öncesi/sonrası veri eşleşti. | Pekiştirme |
| Optimistic Concurrency | İyimser eşzamanlılık | Yazma sırasında sürüm çatışmasını saptar. | Aynı ticket version ile yarışan iki yazımdan biri 409 alır. | Pekiştirme |
| Stale Version | Güncelliğini yitirmiş sürüm | İstemcinin son kayıt sürümünün gerisinde olmasıdır. | Frontend taslağının başlangıç version'ı değişirse otomatik üzerine yazılmaz. | Yeni odak |
| Last Write Wins | Son yazımın geçerliliği | Ayrı sürüm kontrolü olmayan alanlarda son başarılı yazım kalır. | Tag adında vardır; ticket etiket kümesinin concurrency davranışıyla karıştırılmaz. | Yeni odak |
| Deferred Constraint Trigger | Ertelenmiş kısıt tetikleyicisi | Kontrolü transaction sonuna erteleyebilen DB tetikleyicisidir. | Yalnızca test fixture'larında commit hatası oluşturuldu; kalıcı ürün trigger'ı değildir. | Yeni odak |

## 9. REST API ve HTTP

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| API Contract | API sözleşmesi | İstek, yanıt ve hata davranışlarının anlaşmasıdır. | Detay tags alanı ticket nesnesinin içinde değil response kökündedir. | Pekiştirme |
| PUT | Hedef durumu gönderme | Kaynağın hedef durumunu ifade eden HTTP yöntemidir. | Etiket endpoint'ine tek ekleme değil tam hedef ID kümesi gönderilir. | Yeni odak |
| Query String | Sorgu parametreleri | URL üzerinden filtre ve sayfalama taşır. | tagId, mine ve assignment birlikte uygulanabilir. | Pekiştirme |
| 409 Conflict | Çakışma yanıtı | İsteğin mevcut durumla uyuşmamasını bildirir. | Duplicate etiket adı veya stale ticket version. | Pekiştirme |
| 413 Content Too Large | İstek gövdesi çok büyük | Belirlenen istek boyutu sınırının aşılmasıdır. | Etiket kümesi endpoint'inde 8192 bayt sınırı. | Yeni odak |

## 10. React ve TypeScript

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Type Guard | Tip daraltma kontrolü | Çalışma anındaki değer kontrolüyle tipi güvenle daraltır. | History enum ve string değerleri kullanılmadan kontrol edilir. | Pekiştirme |
| Optional Property | İsteğe bağlı alan | Alan bulunmayabileceğini tipte belirtir. | Eski history response'larında yeni alanlar eksik olabilir. | Yeni odak |
| Null / Undefined | Null / eksik değer ayrımı | Açık boşluk ile gönderilmemiş alan farklıdır. | TagAdded oldValue null olduğunda Yok; eksikse fallback. | Yeni odak |
| Conditional Rendering | Koşullu gösterim | Role veya duruma göre UI üretir. | Customer etiket düzenleme kontrolünü görmez. | Pekiştirme |
| React Text Rendering | React metin gösterimi | String'i HTML olarak yorumlamadan gösterir. | Etiket adı ve history snapshot'ı JSX text node olarak sunulur. | Yeni odak |

## 11. State Management

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Local State | Yerel durum | Bileşenin kullanıcı etkileşimi durumudur. | Seçilen tagIds ve açık düzenleme formu useState ile tutulur. | Pekiştirme |
| Server State | Sunucu durumu | Sunucudan alınan ve yeniden doğrulanabilen veridir. | Katalog ve ticket detayları TanStack Query ile alınır. | Pekiştirme |
| Draft State | Düzenleme taslağı | Kaydedilmemiş kullanıcı seçimini saklar. | İlk küme ve başlangıç version'ı taslakla birlikte tutulur. | Yeni odak |
| Set Difference | Küme farkı | İki kümenin yalnızca birinde bulunan elemanları çıkarır. | Backend yalnızca eklenen/kaldırılan TicketTag satırlarını değiştirir. | Yeni odak |
| Set Equality | Küme eşitliği | Sıra önemsemeden üyelerin eşitliğini değerlendirir. | Aynı seçimin farklı sırası no-op sayılır; gereksiz mutation yapılmaz. | Yeni odak |

## 12. TanStack Query ve cache yönetimi

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Query Key | Sorgu anahtarı | Cache girdisinin hangi isteğe ait olduğunu tanımlar. | tagId dahil query string ticket listesi anahtarına girer. | Pekiştirme |
| Cache Invalidation | Cache geçersizleştirme | Verinin yeniden alınmasını gerektiren durumunu işaretler. | Etiket adı değişince katalog, detay ve listeler yenilenir. | Pekiştirme |
| Prefix Matching | Önek eşleştirme | Anahtar başlangıcına uyan tüm sorguları hedefler. | tickets öneki farklı etiket/atama filtrelerini birlikte kapsar. | Pekiştirme |
| Dependent / Conditional Query | Koşullu sorgu | Gereken koşul sağlanınca veri isteği yapar. | Customer ve Closed detayda etiket kataloğu sorgusu disabled'dır. | Pekiştirme |
| Refetch | Yeniden veri alma | Sunucudaki güncel görünümü yükler. | 409 sonrası ticket yenilenir; taslak otomatik gönderilmez. | Pekiştirme |
| Cache Clear | Cache temizleme | Önceki oturumun saklanan verilerini kaldırır. | Mevcut login/logout akışında QueryClient temizliği korunur. | Pekiştirme |

## 13. Kullanıcı deneyimi

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Localization | Yerelleştirme | Teknik değerleri arayüz dilinde sunar. | Status/Priority Türkçeleştirilir; backend enum adları değişmez. | Pekiştirme |
| Loading / Error / Empty State | Yüklenme / hata / boş durum | Veri akışının kullanıcıya görünür sonuçlarıdır. | Boş katalog ve başarısız silme ayrı bildirilir. | Pekiştirme |
| Confirmation Dialog | Onay diyaloğu | Geri alınması zor kullanıcı işlemini teyit eder. | Etiket silmeden önce tarayıcı onayı istenir. | Yeni odak |
| Responsive Layout | Uyarlanabilir yerleşim | Dar ve geniş ekranlarda içeriği kullanılabilir tutar. | Etiketler satır kırar; geçmiş eski/yeni değerleri mobilde alt alta gelir. | Pekiştirme |
| Accessibility | Erişilebilirlik | Farklı kullanım biçimlerini destekleyen tasarımdır. | Label, disabled ve focus stilleri ele alındı; ekran okuyucu testi doğrulanmadı. | Yeni odak |

## 14. Test ve kalite güvencesi

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Regression Test | Regresyon testi | Yeni değişikliklerin mevcut davranışı bozmadığını sınar. | ND-002/005/006 testleri ND-007 ile birlikte çalışır. | Pekiştirme |
| Integration Test | Entegrasyon testi | Katmanların birlikte çalışmasını sınar. | Gerçek API/PostgreSQL ile FK, tenant ve rollback senaryoları. | Pekiştirme |
| Negative Test | Olumsuz senaryo testi | Geçersiz isteğin güvenli reddini doğrular. | 403/404/409 beklenen sonuçları test başarısı olabilir. | Pekiştirme |
| Test Fixture | Test verisi | Senaryoya özel başlangıç kaydıdır. | Benzersiz sentetik talep ve etiketlerle yarış testleri ayrılır. | Pekiştirme |
| Opt-in Test | Açıkça etkinleştirilen test | Ek ortam koşulları gerektiren kontrolleri seçer. | HISTORY_DB_CHECKS ve TAG_DB_CHECKS birlikte tam kapsam sağlar. | Yeni odak |
| End-to-End Acceptance | Uçtan uca kabul | Kullanıcı akışının bütününü kontrol eder. | QA-001 için 20/20 manuel sonuç kullanıcı tarafından bildirildi. | Yeni odak |
| Test Count / Coverage | Test sayısı / kapsam ayrımı | Sayısal toplam kodun ne kadarının sınandığını tek başına göstermez. | 753 kontrol yüzde 100 code coverage anlamına gelmez. | Yeni odak |

## 15. Git ve CI/CD

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Branch | Dal | Bir özelliğin geliştirme çizgisidir. | ND-006 ve ND-007 feature branch'lerinde geliştirildi. | Pekiştirme |
| Commit | Değişiklik kaydı | İlgili dosya değişikliklerini sürüm geçmişinde saklar. | Backend/frontend ayrı commit'lerle teslim edildi. | Pekiştirme |
| Pull Request | Birleştirme önerisi | Değişikliği hedef branch'e alma sürecidir. | PR #5 ve #6 main'e birleşti. | Pekiştirme |
| Merge Commit | Birleştirme kaydı | Birleşen iki çizginin ebeveynlerini taşır. | 66fd61b ve 64ffc04 yerel Git'te doğrulandı. | Pekiştirme |
| CI | Sürekli entegrasyon | Commit/PR için otomatik kalite kontrollerini çalıştırır. | Her iki PR ve main run'ı GitHub'da success; yerel tam kapsamla eş tutulmaz. | Pekiştirme |
| CD | Sürekli teslim / dağıtım | Doğrulanmış ürünü yayınlama sürecidir. | Sınır kavramı: gerçek production deployment yapılmadı. | Pekiştirme |

## 16. Yazılım mühendisliği ilkeleri

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| DRY | Tekrardan kaçınma | Aynı bilginin ayrı yerlerde tutarsızlaşmasını önler. | Status/Priority için mevcut label sözlükleri kullanılır. | Pekiştirme |
| Separation of Concerns | Sorumluluk ayrımı | Farklı görevleri anlaşılır kod alanlarına ayırır. | Saf history/tag yardımcıları UI gösteriminden ayrıdır; bileşen bağımlılıkları bakım konusudur. | Pekiştirme |
| Technical Debt | Teknik borç | Bakım ve ilerleme maliyetini artıran mevcut ihtiyaçtır. | ND-008 bağımlılık bakımı ve frontend bileşen bağlantıları açık takip maddeleridir. | Yeni odak |
| Evidence-based Reporting | Kanıta dayalı raporlama | Başarı iddiasını kaynağı ve sınırıyla birlikte verir. | Yerel otomatik, kullanıcı manuel ve uzak CI sonuçları ayrı raporlanır. | Pekiştirme |
| AI-assisted Development | Yapay zekâ destekli geliştirme | Uygulama ve incelemede araç desteği kullanılmasıdır. | Codex'in kod geliştirmesi çalışanın bağımsız kodlama becerisi sayılmaz. | Pekiştirme |

## Kavramları birlikte okuma

Etiket seçimi Local State içinde bir Draft State oluşturur. Set Equality no-op kontrolünü yapar; değişiklik varsa version ile API isteği gider. Backend yetki ve validation sonrası Set Difference hesaplar. SaveChangesAsync, ilişki ve Audit Trail yazımlarını aynı transaction içinde tutar. Concurrency conflict 409 üretirse frontend Refetch yapar; taslağı otomatik yeni sürüme uygulamaz. Başarıda Prefix Matching ile Cache Invalidation liste ve detayları yeniler. Bu akış etiket adının Last Write Wins davranışından ayrıdır.

Toplam 16 kategori, 89 terim: 59 pekiştirme, 30 yeni odak. Açıklamalar mevcut uygulamayı ve belirtilen sınırları anlatır; gelecekteki görevlerin çözüm planı değildir.

[README](../../README.md) · [API](../api-overview.md) · [Domain](../domain-overview.md) · [Test yaklaşımı](../testing.md)
