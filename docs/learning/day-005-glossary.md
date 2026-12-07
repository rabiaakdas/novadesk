# İş günü 005 — Teknik kavramlar sözlüğü

Tarih: 7 Aralık 2026. [Günlük rapor](../workdays/day-005.md), ND-011 kaynak kodu, test ve ölçüm kayıtları temel alınmıştır. Erişilemeyen ND-010 görüşmelerinin tamamı incelenmiş sayılmaz.

**Pekiştirme:** önceki dört sözlükte aynı İngilizce adla yer alan terim (harf büyüklüğü farkı yok sayılır). **Yeni odak:** önceki tablolarda ayrı satırı bulunmayan, bugün kullanılan veya sınır olarak değerlendirilen terim. Bu ayrım kişinin kavramı ilk kez öğrendiğini veya bağımsız ustalık kazandığını kanıtlamaz. Yapılmamış yük testi gibi konular açıkça sınır olarak işaretlidir.

[Birinci gün](day-001-glossary.md) · [İkinci gün](day-002-glossary.md) · [Üçüncü gün](day-003-glossary.md) · [Dördüncü gün](day-004-glossary.md)

**9 kategoride 45 kavram: 17 yeni odak, 28 pekiştirme.**

## 1. Teknik borç ve kapsam

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Technical Debt | Teknik borç | İleride bakım gerektiren tasarım veya uygulama yükümlülüğüdür. | ND-010 mevcut borçları değerlendirdi; detay aktarımı ND-011 ile ele alındı. | Pekiştirme |
| Backlog | İş listesi | Ürün ve bakım işlerinin takip edildiği listedir. | Docker uyarıları ND-008 takibinde kaldı; yeni teslim tarihleri belirlenmiş sayılmadı. | Pekiştirme |
| Scope Control | Kapsam kontrolü | İşi belirlenen sınırlar içinde tutmaktır. | Yeni bağımlılık, migration ve ilgisiz refactoring eklenmedi. | Pekiştirme |
| Deprecation | Kullanımdan kaldırma bildirimi | Bir sürüm veya özelliğin kullanımının bırakılması yönündeki bildirimdir. | ESLint destek uyarısı tekrar görüldü; kapatılmış sayılmadı. | Pekiştirme |

## 2. API sözleşmesi ve veri aktarımı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| API Contract | API sözleşmesi | İstek, yanıt ve hata davranışlarının ortak anlaşmasıdır. | history alanı boş dizi olarak korunur. | Pekiştirme |
| Backward Compatibility | Geriye dönük uyumluluk | Eski tüketicilerin davranışını sürdürmektir. | Parametresiz detay isteği geçmişi göndermeye devam eder. | Pekiştirme |
| Optional Query Parameter | İsteğe bağlı sorgu parametresi | URL parametresi verilmediğinde varsayılan davranış uygulanır. | includeHistory verilmezse true kabul edilir. | Yeni odak |
| Response Payload | Yanıt gövdesi | HTTP yanıtının taşıdığı uygulama verisidir. | JSON gövdesi aynı fixture üzerinde byte olarak ölçüldü. | Yeni odak |
| Validation | Doğrulama | Girdinin biçim ve iş kurallarına uygunluğunu denetler. | Boş ve tekrarlanan includeHistory 400 üretir. | Pekiştirme |

## 3. EF Core ve sorgu davranışı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Conditional Query Execution | Koşullu sorgu çalıştırma | Sorguyu yalnızca gerekli dalda yürütmektir. | false durumunda History ToListAsync çağrısı yapılmaz. | Yeni odak |
| Deferred Execution | Ertelenmiş çalıştırma | Sorgu ifadesinin sonuç istenene kadar çalışmamasıdır. | Sorgu kurmak ile DB komutunu yürütmek birbirinden ayrılır. | Pekiştirme |
| Projection | Alan seçimi | Yanıta gereken kolonları seçer. | Mevcut history projection alanları true dalında korunur. | Pekiştirme |
| Materialization | Sonuçları nesnelere dönüştürme | Veritabanı sonuçlarını uygulama belleğinde oluşturur. | false dalı geçmişi yükleyip silmez; yükleme yapılmadan boş liste verir. | Yeni odak |

## 4. Güvenlik

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Authentication | Kimlik doğrulama | Geçerli kullanıcı oturumunu belirler. | İsteklerde mevcut Bearer ve refresh davranışı korundu. | Pekiştirme |
| Resource-Based Authorization | Kaynak bazlı yetkilendirme | Belirli kayda erişim hakkını denetler. | Find/TicketAccess parametre kontrolünden önce çalışır. | Pekiştirme |
| Tenant Isolation | Firma yalıtımı | Firmaların birbirlerinin verisine erişmesini engeller. | Atlas–Poyraz izolasyonu iki yönde sınandı. | Pekiştirme |
| Customer Ownership | Müşteri sahipliği | Müşterinin erişimini kendi kayıtlarına sınırlar. | Başka müşterinin talebi false modunda da 404 döndürür. | Pekiştirme |

## 5. Performans ölçümü

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Baseline | Başlangıç ölçümü | Değişiklik öncesi karşılaştırma noktasıdır. | Aynı sentetik talebin 11.997 byte yanıtı kaydedildi. | Yeni odak |
| Warm-up | Isınma çalıştırması | Ölçüm öncesi başlangıç etkilerini azaltmayı hedefleyen denemedir. | Her varyantta üç istek ölçüm dışı bırakıldı; tüm ortam etkilerinin giderildiği iddia edilmez. | Yeni odak |
| Median | Medyan | Sıralı örneklerin ortasındaki değerdir. | Her varyantın 15 süre örneğinden hesaplandı. | Yeni odak |
| Percentile | Yüzdelik dilim | Örneklerin belirli oranının altında kaldığı eşiktir. | 15 örnekte nearest-rank P95 en yüksek örneğe karşılık gelir. | Yeni odak |
| Measurement Variability | Ölçüm değişkenliği | Ortam ve çalışma zamanı etkileriyle sonuçların dalgalanmasıdır. | Sonrası false, önceki baseline medyanından daha yavaştı; genel hızlanma denmedi. | Yeni odak |
| UTF-8 | Unicode kodlaması | Metni değişken sayıda byte ile temsil eder. | Gövde ölçümü karakter sayısı değil UTF-8 byte sayısıdır. | Yeni odak |
| Load Test | Yük testi | Sistemin kontrollü yoğunluk altında davranışını ölçer. | Yapılmadı; seri yerel ölçümler bunun yerine geçmez. | Yeni odak |

## 6. PostgreSQL kanıtı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Transaction | İşlem bütünü | İşlemleri bir oturum kapsamında bütün olarak yönetir. | Kilit testi transaction sonunda bırakılan geçici kilit kullandı. | Pekiştirme |
| Table-Level Lock | Tablo düzeyinde kilit | Tablo erişimlerini kilit moduna göre kısıtlar. | History üzerinde kısa ACCESS EXCLUSIVE kontrolü yapıldı; mevcut row-level lock ile aynı kavram değildir. | Yeni odak |
| Positive Control | Pozitif kontrol | Test mekanizmasının beklenen etkiyi gerçekten gözlediğini kanıtlar. | true SELECT beklerken false tamamlandı; kilidin etkisiz olması ihtimali kontrol edildi. | Yeni odak |
| pg_stat_activity | PostgreSQL etkinlik görünümü | Oturumların yürüttüğü komutları ve durumları gösterir. | Bekleyen History SELECT komutu yakalandı. | Yeni odak |
| Rollback | Geri alma | Transaction etkilerini geri alıp kaynakları serbest bırakır. | Kilit finally içindeki ROLLBACK ve bağlantı kapanışıyla kaldırıldı. | Pekiştirme |

## 7. Frontend ve cache

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| TypeScript | Tip denetimli JavaScript | Veri şekillerini geliştirme aşamasında kontrol eder. | Mevcut TicketDetail tipi değişmeden history dizisi korunur. | Pekiştirme |
| Query Key | Sorgu kimliği | Cache girdisini istek kapsamıyla tanımlar. | Detay anahtarı ticket/id olarak kaldı; başka full-history tüketicisi bulunmadı. | Pekiştirme |
| Prefix Matching | Önek eşleştirme | Bir anahtar ailesini birlikte hedefler. | ticket/id invalidation history ve seçenekleri de kapsar. | Pekiştirme |
| Cache Invalidation | Önbelleği geçersizleştirme | Verinin güncelliğini yitirdiğini bildirir. | Talep ve etiket mutation işlemleri yeni yanıtı yeniden getirir. | Pekiştirme |
| QueryObserver | Sorgu gözlemcisi | TanStack Query sonucuna aktif abonelik sağlar. | Testler invalidation sonrasında aktif sorguların refetch edildiğini gözledi. | Yeni odak |

## 8. Test ve kalite

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Regression Test | Gerileme testi | Yeni değişikliğin mevcut davranışları bozmadığını sınar. | 13 backend, 66 API ve 7 frontend yeni kontrol eklendi. | Pekiştirme |
| Test Fixture | Test verisi düzeni | Kontrol için bilinen başlangıç verisi sağlar. | 30 yorumlu talep baseline ve sonrası ölçümlerde aynı kaldı. | Pekiştirme |
| Test Double | Test yerine geçen nesne | Testte gerçek bağımlılığın kontrollü alternatifidir. | Frontend otomatik testlerinde fetch stub kullanılır; gerçek HTTP kontrolleri ayrıca yapılır. | Yeni odak |
| Integration Test | Entegrasyon testi | Parçaları gerçek bağlantılarıyla sınar. | 16 HTTP kontrolü frontend proxy üzerinden backend yanıtını sınadı. | Pekiştirme |
| Type Checking | Tip denetimi | Tip uyumsuzluklarını çalıştırmadan yakalar. | Readonly anahtar ve toSorted lib hataları düzeltilerek tekrar kontrol edildi. | Pekiştirme |
| Manual Testing | Manuel test | Senaryoların insan tarafından uygulanmasıdır. | 10/10 sonucu geliştiricinin beyanıdır. | Pekiştirme |

## 9. Git ve teslim kanıtı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Pull Request | İnceleme talebi | Değişikliği review ve birleştirmeye sunar. | ND-011 PR #8 ile teslim edildi. | Pekiştirme |
| Merge Commit | Birleştirme kaydı | İki geliştirme hattını ortak geçmişte birleştirir. | 6904d48 main ve feature hattının iki ebeveynini korur. | Pekiştirme |
| CI | Sürekli entegrasyon | Değişiklikler için otomatik doğrulama çalıştırır. | PR #19 ve main #20 başarıları uzak kayıtlardan doğrulandı. | Pekiştirme |
| Branch Cleanup | Dal temizliği | Tamamlanan işin gereksiz yerel/uzak dal referansını kaldırır. | Feature dalının iki tarafta bulunmadığı kontrol edildi; geçmiş commit silinmedi. | Yeni odak |
| Evidence-based Reporting | Kanıta dayalı raporlama | Sonucu dayandığı kanıt türü ve sınırla aktarır. | Yerel 1.106, ek HTTP 16 ve bildirilen manuel 10 ayrı tutulur. | Pekiştirme |
