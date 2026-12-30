# İş günü 022 — Teknik kavramlar sözlüğü

Tarih: 30 Aralık 2026. [Günlük rapor](../workdays/day-022.md) kapsamında **14 kavram: 6 yeni odak, 8 pekiştirme**.

Yeni odak ilk öğrenme anı veya bağımsız yeterlilik iddiası değildir. Önceki sözlüklerin ilgili terim satırları karşılaştırıldı. [Gün 1](day-001-glossary.md) Race Condition/Unique Constraint, [Gün 2](day-002-glossary.md) Test Isolation, [Gün 12](day-012-glossary.md) Lock Barrier/asenkron polling ve [Gün 13](day-013-glossary.md) Exception Handling/Best-Effort Cleanup pekiştirildi. Deterministik concurrency yaklaşımı önceki kilit bariyeri çalışmasının pekiştirmesidir.

## Veri bütünlüğü ve hata sözleşmesi

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Race Condition | Yarış koşulu | İşlemlerin kesişen zamanlamasının sonucu etkilemesidir. | İki kullanıcı oluşturma isteği aynı e-posta ön kontrolünden geçebilir. | Pekiştirme |
| TOCTOU | Kontrol ile kullanım arasındaki yarış | Kontrol edilen koşulun işlem uygulanana kadar değişebilmesidir. | AnyAsync sonrasında başka istek aynı normalize e-postayı kaydedebilir. | Yeni odak |
| Unique Constraint | Benzersizlik kısıtı | Aynı anahtarın tekrarını veritabanında engeller. | TenantId ve NormalizedEmail birleşimi duplicate kaydı engeller. | Pekiştirme |
| Transaction Isolation | Transaction yalıtımı | Eşzamanlı transactionların birbirlerinin değişikliklerini nasıl gördüğünü belirler. | Transaction açılması ön kontrol yarışını tek başına engellemedi; isolation seviyesi değiştirilmedi. | Yeni odak |
| SQLSTATE | Veritabanı hata kodu | Veritabanı hata sınıfını mesaj dilinden bağımsız belirten koddur. | 23505 unique violation için kontrol edildi; farklı kodlar aynı eşlemeye alınmadı. | Yeni odak |
| Exception Handling | İstisna yönetimi | Hataları doğru sınırda kontrollü sonuca çevirir. | Merkezi handler ilgili ihlali mevcut Türkçe 409 yanıtına dönüştürür. | Pekiştirme |
| Constraint-specific Error Mapping | Kısıta özel hata eşleme | Hatanın hem türünü hem hangi kısıttan geldiğini dikkate alır. | 23505 ve tam index adı birlikte eşleşir; UserNameIndex hatası gizlenmez. | Yeni odak |

## Concurrency testleri ve cleanup

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Deterministic Concurrency Testing | Deterministik eşzamanlılık testi | Yarışın gerçekleşmesini rastlantıya bırakmadan belirli bekleme noktalarıyla doğrular. | Her iki INSERT test kilidinde beklemeden kilit bırakılmaz. | Pekiştirme |
| Lock Barrier | Kilit eşzamanlama bariyeri | Testin işlem ilerleyişini gerçek kilit beklemesiyle eşgüdümler. | SELECT serbestken INSERT bekleten SHARE kilidi kullanıldı. | Pekiştirme |
| Asynchronous Polling | Asenkron durum yoklama | Kontrol sorgularını beklerken event loop ilerlemesine izin verir. | pg_stat_activity ve blocker zinciri asenkron sorgulanarak HTTP istekleri engellenmez. | Pekiştirme |
| Test Isolation | Test izolasyonu | Test verisinin diğer koşular ve mevcut verilerle karışmasını sınırlar. | Her koşuya özel sentetik e-postalar üretilir; yalnız bu kayıtlar temizlenir. | Pekiştirme |
| Promise.allSettled | Tüm Promise sonuçlarını bekleme | Başarılı veya başarısız bütün işlemler sonuçlanana kadar bekler. | Kilit bırakma başarısız olsa bile iki HTTP isteğinin sonuçlanması beklenir. | Yeni odak |
| Best-Effort Cleanup | Bağımsız temizlik girişimi | Bir temizlik adımı başarısız olsa bile diğerlerini denemeyi sürdürür. | DB cleanup başarısızlığında her yönetici oturumu için logout yine denenir; başarı garanti edilmez. | Pekiştirme |
| Primary Error Preservation | Asıl hatanın korunması | Temizlik hatasının testin ilk başarısızlık nedenini örtmesini önler. | Cleanup hataları ayrıca raporlanır; ilk test exceptionı yeniden fırlatılır. | Yeni odak |

## Güvence sınırı

Unique index veri bütünlüğünü korur; 409 eşlemesi beklenen çatışmayı doğru HTTP sözleşmesiyle anlatır. Transaction isolation değiştirilmedi. Cleanup dayanıklılığı kod akışıyla güçlendirildi fakat hata enjeksiyonu yapılmadı. CI entegrasyonu, uzak CI başarısı anlamına gelmez.

[README](../../README.md) · [Günlük rapor](../workdays/day-022.md) · [Önceki sözlük](day-021-glossary.md)
