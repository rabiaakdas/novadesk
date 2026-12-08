# İş günü 006 — Teknik kavramlar sözlüğü

Tarih: 8 Aralık 2026. [Günlük rapor](../workdays/day-006.md), ND-012 kaynakları ve test kayıtları temel alınmıştır.

**7 kategoride 46 kavram: 11 yeni odak, 35 pekiştirme.**

Pekiştirme sınıflandırması önceki beş günün sözlüklerine dayanır. İngilizce adın farklı olması tek başına yeni kavram sayılmaz: Pessimistic Concurrency → Pessimistic Locking, Row-Level Locking → Row-Level Lock, Parameterized Query → Parameterized SQL, Cache Isolation → Cache Key Isolation ve Targeted Cache Invalidation → Cache Invalidation eşleştirmeleri kullanıldı. Yeni odak, önceki sözlüklerde ayrı işlenmemiş bugünkü ayrıntıdır; kişinin kavramı ilk kez öğrendiği veya bağımsız yeterlilik kazandığı iddiası değildir. Direct/Indirect Information Disclosure, önceki genel Information Disclosure konusunun bugünkü ayrı güvenlik odaklarıdır.

[Birinci gün](day-001-glossary.md) · [İkinci gün](day-002-glossary.md) · [Üçüncü gün](day-003-glossary.md) · [Dördüncü gün](day-004-glossary.md) · [Beşinci gün](day-005-glossary.md)

## 1. Gereksinim ve veri görünürlüğü

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Internal Notes | Özel notlar | Yalnızca iç ekip için tutulan, normal yorumlardan ayrı içeriktir. | TicketInternalNote ve ayrı panel; Customer okuyamaz. | Yeni odak |
| Data Visibility | Veri görünürlüğü | Hangi verinin hangi kullanıcıya sunulduğunu belirleyen kapsamdır. | Notlar ve sayıları müşteri response modellerinde yoktur. | Yeni odak |
| Direct Information Disclosure | Doğrudan bilgi ifşası | Gizli içeriğin veya kimliğin doğrudan açığa çıkmasıdır. | Body ve author alanları Customer endpoint yanıtlarına eklenmez. | Yeni odak |
| Indirect Information Disclosure | Dolaylı bilgi ifşası | İçerik açılmasa da yan bilgilerden varlığının anlaşılmasıdır. | Not eklenince Ticket Version, UpdatedAt ve history değişmez. | Yeni odak |
| Defense in Depth | Katmanlı savunma | Tek kontrole güvenmek yerine birbirini destekleyen kontroller kullanmaktır. | UI rol kontrolü, endpoint policy, kaynak yetkisi, query filter ve FK birlikte işler. | Pekiştirme |
| Acceptance Criteria | Kabul kriterleri | İşin tamamlanmasını belirleyen gözlenebilir koşullardır. | Customer kendi talebinin notunu dahi görememelidir. | Pekiştirme |

## 2. Tenant ve veri modeli

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Tenant Isolation | Firma yalıtımı | Bir firmanın verisinin diğerine açılmasını önler. | İki yönlü Atlas–Poyraz erişimi test edildi. | Pekiştirme |
| Composite Foreign Key | Bileşik dış anahtar | Birden fazla kolonla ilişkisel bütünlük kurar. | TenantId/TicketId ve TenantId/AuthorId ilişkileri aynı firmayı zorunlu kılar. | Pekiştirme |
| Global Query Filter | Genel sorgu filtresi | Entity sorgularına ortak koşul uygular. | InternalNotes sorguları CurrentUser tenant kapsamındadır. | Pekiştirme |
| Tenant Write Protection | Tenant yazma koruması | Yanlış firma adına yazma veya firma değiştirme girişimini reddeder. | SaveChangesAsync ITenantEntity değişikliklerini kontrol eder. | Yeni odak |
| DeleteBehavior.Restrict | Silme kısıtı | İlişkili kayıt varken üst kaydın silinmesini engeller. | Notun Ticket ve ApplicationUser ilişkilerinde kullanılır. | Pekiştirme |
| Migration | Şema geçişi | Model değişikliğini sürümlenmiş veritabanı adımlarına dönüştürür. | TicketInternalNotes yalnızca yeni tablo/ilişkilerini ekledi. | Pekiştirme |
| Composite Index | Bileşik indeks | Birden fazla kolon üzerinde arama/sıralamayı destekler. | TenantId, TicketId, CreatedAt listeleme indeksi. | Pekiştirme |

## 3. Transaction ve concurrency

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Transaction | İşlem bütünü | Veritabanı işlemlerini commit veya rollback sınırında yürütür. | Durum kontrolü ve not insert aynı transaction içindedir. | Pekiştirme |
| Pessimistic Concurrency | Kötümser eşzamanlılık kontrolü | Çakışmayı beklemek yerine işlem sırasında kilitleyerek sıralar. | Not yazma ile kapatma aynı talep satırında sıralanır. | Pekiştirme |
| Optimistic Concurrency | İyimser eşzamanlılık kontrolü | Kayıt sürümünü denetleyerek eski veriyle güncellemeyi reddeder. | Mevcut Ticket Version davranışı korundu; not sürümü değiştirmez. | Pekiştirme |
| Row-Level Locking | Satır düzeyinde kilitleme | Belirli satırdaki çakışan işlemleri bekletir. | İlgili Ticket satırı kilitlenir; uygulama çapında kilit oluşturulmadı. | Pekiştirme |
| SELECT FOR UPDATE | Güncelleme için kilitleyerek okuma | Seçilen satırı transaction bitene kadar kilitler. | Güncel Closed durumu kilit alındıktan sonra kontrol edilir. | Pekiştirme |
| Parameterized Query | Parametreli sorgu | Değerleri SQL metninden ayrı parametre olarak iletir. | FromSqlInterpolated id ve TenantId değerlerini parametreler. | Pekiştirme |
| AsNoTracking | Takipsiz okuma | Sonucu Change Tracker üzerinden mevcut nesneyle birleştirmeden okur. | İlk Find sorgusunun eski durumu yerine kilit sonrası güncel durum alınır. | Pekiştirme |
| Rollback | Geri alma | Başarısız transaction içindeki değişiklikleri geri alır. | Deferred trigger commit hatasında özel not kalmadı. | Pekiştirme |
| Post-Commit Failure | Commit sonrası hata | Veri kalıcılaştıktan sonra yanıt hazırlama gibi bir adımın başarısız olmasıdır. | Yazar adı sorgusu commit sonrasındadır; hata olursa not kaydedilmiş olabilir. | Yeni odak |
| Snapshot Consistency | Anlık görüntü tutarlılığı | Birden fazla okumanın aynı veri görünümüne dayanmasıdır. | Count ve sayfa sorguları için garanti edilmez; ek çözüm uygulanmadı. | Yeni odak |

## 4. API ve yetkilendirme

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| RBAC | Rol bazlı erişim denetimi | İşlemi kullanıcının rolüne göre sınırlar. | Admin/SupportAgent policy; Customer GET/POST için 403. | Pekiştirme |
| Resource-Based Authorization | Kaynak bazlı yetkilendirme | Belirli kayıt üzerinde yetkiyi denetler. | Mevcut Find/TicketAccess kullanılır; yabancı kaynak 404. | Pekiştirme |
| Validation | Doğrulama | Girdinin biçim ve iş kurallarını denetler. | Body zorunlu, ham uzunluk en çok 4000; trim sonrası boş olamaz. | Pekiştirme |
| Deterministic Ordering | Belirli sıralama | Eşit anahtarları da çözerek tutarlı sıra üretir. | CreatedAt DESC ardından Id DESC. | Pekiştirme |
| 201 Created | Oluşturuldu yanıtı | Yeni kaynak oluşturulduğunu bildiren HTTP durumudur. | POST yeni notu ve koleksiyon Location bilgisini döndürür. | Pekiştirme |

## 5. React ve form davranışı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| useSyncExternalStore | Harici store aboneliği | React bileşenini dışarıdaki store değişiklikleriyle uyumlu tutar. | Panel auth.subscribe/auth.get ile oturum değişikliklerini izler. | Yeni odak |
| useRef | Kalıcı değişebilir referans | Render tetiklemeden renderlar arasında değer tutar. | busy.current hızlı ikinci gönderimi engeller. | Yeni odak |
| Duplicate Submission | Tekrarlanan gönderim | Aynı kullanıcı eyleminin birden fazla isteğe dönüşmesidir. | Ref kilidi ve pending disabled kontrolü; sunucu idempotency anahtarı eklenmedi. | Yeni odak |
| Controlled Input | Kontrollü form alanı | Değeri React state tarafından yönetilen girdidir. | Textarea body state ve karakter sayacıyla çalışır. | Pekiştirme |
| React Key | React öğe kimliği | Bileşenin kimliğini ve yeniden oluşturulmasını belirler. | Tenant/kullanıcı/rol/talep değişince panel taslağı sıfırlanır. | Pekiştirme |
| React Text Rendering | React metin gösterimi | Kullanıcı metnini HTML kodu olarak yorumlamadan gösterir. | Not body ve author düz metindir; dangerouslySetInnerHTML yoktur. | Pekiştirme |

## 6. Cache ve oturum

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Cache Isolation | Önbellek yalıtımı | Farklı veri kapsamlarını ayrı cache kimliklerinde tutar. | Anahtarda tenant, kullanıcı, rol, talep ve sayfa bulunur. | Pekiştirme |
| Session Isolation | Oturum yalıtımı | Bir kullanıcının verisini başka oturuma taşımamaktır. | Güncel auth kapsamı sorgu/POST öncesi denetlenir; logout cache temizliği korunur. | Yeni odak |
| Targeted Cache Invalidation | Hedefli önbellek geçersizleştirme | Yalnızca etkilenen sorgu ailesini güncelliğini yitirmiş sayar. | Not POST sonrası ilgili özel not sayfaları yenilenir; dashboard/history etkilenmez. | Pekiştirme |
| Mutation | Veri değiştirme işlemi | Sunucuda veri oluşturan veya değiştiren işlemdir. | Not POST başarısı formu temizler; hata metni korur. | Pekiştirme |
| Query Key | Sorgu kimliği | TanStack Query cache girdisini tanımlar. | internal-notes öneki mevcut ticket/history anahtarlarından ayrıdır. | Pekiştirme |

## 7. Güvenlik, test ve teslim

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Negative Test | Olumsuz durum testi | Yasak veya geçersiz işlemin reddini sınar. | Customer, yanlış tenant, boş Body ve kapalı talep denendi. | Pekiştirme |
| Regression Test | Gerileme testi | Yeni geliştirmede önceki davranışların korunmasını sınar. | 110 yeni regresyon kontrolü; önceki testler korundu. | Pekiştirme |
| Integration Test | Entegrasyon testi | Bileşenlerin gerçek bağlantılarıyla birlikte davranışını sınar. | PostgreSQL yarış testleri ve 36 frontend proxy HTTP kontrolü. | Pekiştirme |
| Deferred Constraint Trigger | Ertelenen kısıt tetikleyicisi | Transaction sonunda hata üretmeye uygun veritabanı tetikleyicisidir. | Kontrollü commit hatasıyla rollback sınandı; test trigger kaldırıldı. | Pekiştirme |
| Manual Testing | Manuel test | Senaryoların kullanıcı tarafından uygulanmasıdır. | 13/13 kabul sonucu kullanıcı beyanıdır; otomatik DOM testi değildir. | Pekiştirme |
| Code Review | Kod incelemesi | Değişikliğin doğruluk ve bakım açısından değerlendirilmesidir. | Backend/frontend review tamamlanması bildirildi; post-commit hata riski kayda alındı. | Pekiştirme |
| CI | Sürekli entegrasyon | Değişiklikleri otomatik pipeline ile doğrular. | PR #22 ve main #23 başarıları API üzerinden doğrulandı. | Pekiştirme |
