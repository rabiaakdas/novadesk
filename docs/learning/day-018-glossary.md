# İş günü 018 — Teknik kavramlar sözlüğü

Tarih: 24 Aralık 2026. [Gün 18 raporu](../workdays/day-018.md) kapsamında **18 kavram: 7 yeni odak, 11 pekiştirme**.

Yeni odak, bu günlükte ayrıca ele alınan kavramdır; ilk öğrenme anı veya bağımsız yeterlilik iddiası değildir. İlgili [Gün 1](day-001-glossary.md), [Gün 2](day-002-glossary.md), [Gün 3](day-003-glossary.md), [Gün 4](day-004-glossary.md), [Gün 10](day-010-glossary.md) ve [Gün 13](day-013-glossary.md) başlıklarıyla sınırlı karşılaştırma yapıldı. Query Key/Cache Key Isolation gibi eşdeğer konular pekiştirme sayıldı.

## Form, taslak ve izin

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Controlled Component | Kontrollü bileşen | Alan değerini React state veya prop belirler. | Düzenleme alanları korunan taslak değerlerini gösterir. | Yeni odak |
| Uncontrolled Component | Kontrolsüz bileşen | Güncel alan değerini DOM tutar; başlangıç değeri defaultValue ile verilebilir. | Önceki form davranışıyla karşılaştırıldı; genel form dönüşümü yapılmadı. | Yeni odak |
| Dirty State | Değiştirilmiş form durumu | Kullanıcının kaydedilmemiş değişiklik yaptığını ifade eder. | İlk düzenlemede alan değerleri ve başlangıç version'ı korunur. | Yeni odak |
| Draft State | Taslak durum | Kaydedilmemiş düzenleme verisidir. | İzin kaybında görünür kalır; güncel sunucu version'ıyla otomatik değiştirilmez. | Pekiştirme |
| Session Generation | Oturum kuşağı | Aynı hesapla tekrar giriş dahil farklı oturumları ayırır. | Talep state'i ve geç mutation callback'leri eski oturumdan ayrılır. | Pekiştirme |
| Defensive Programming | Savunmacı programlama | Beklenmeyen durum değişimlerinde güvenli davranışı korur. | Form açıkken talebin kapanabileceği dikkate alınır. | Pekiştirme |
| Fieldset | Form alanları grubu | İlgili alanları gruplar; disabled ile grup etkileşimini engelleyebilir. | Düzenleme izni kaybolduğunda alanlar devre dışı bırakılır. | Yeni odak |
| Submit Guard | Gönderim koruması | Form gönderilmeden önce geçerli koşulları yeniden denetler. | Yalnız butonu gizlemek yerine submit de engellenir. | Yeni odak |
| Permission-aware UI | Yetkiyi dikkate alan arayüz | Rol ve güncel kaynak durumuna göre eylemleri sunar. | Türkçe izin kaybı mesajı ve Vazgeç erişimi korunur; backend yetkisi yerine geçmez. | Yeni odak |

## Filtreleme ve cache kimliği

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Server-side Filtering | Sunucuda filtreleme | Koşulları sonuçlar indirilmeden veri kaynağında uygular. | categoryId mevcut backend sorgusuna CountAsync ve pagination öncesinde girer. | Pekiştirme |
| Client-side Filtering | İstemcide filtreleme | İndirilmiş kayıtları tarayıcı belleğinde eler. | Karşılaştırma için ele alındı; kategori filtresinde kullanılmadı. | Pekiştirme |
| Query Parameter | Sorgu parametresi | URL üzerinden isteğe ek seçim bilgisi taşır. | Seçili categoryId gönderilir; Tüm kategoriler seçilince parametre yoktur. | Pekiştirme |
| Query Key | Sorgu anahtarı | Cache kaydının hangi istek kapsamına ait olduğunu tanımlar. | Kategori query string üzerinden normal ve takip listesi anahtarlarına girer. | Pekiştirme |
| Cache Identity | Cache kimliği | Farklı sonuç kümelerinin cache içinde ayırt edilmesidir. | Farklı kategori ve takip kapsamları aynı sonuç gibi kullanılmaz. | Pekiştirme |
| Pagination Reset | Sayfa sıfırlama | Filtre değişince ilk sayfaya dönmektir. | Kategori seçimi ve temizleme page=1 üretir. | Pekiştirme |
| Combined Filtering | Birleşik filtreleme | Birden fazla koşulu aynı sorguya uygular. | Kategori, arama, durum, öncelik, atama, etiket ve mine/watched birlikte korunur. | Yeni odak |

## Hata sınırları ve kullanılabilirlik

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Graceful Degradation | Kontrollü işlev azaltımı | Yardımcı bir işlev çalışmadığında temel ekranın kullanılmasını sürdürür. | Kategori listesi yüklenemese de talepler görüntülenir. | Pekiştirme |
| Error Isolation | Hata izolasyonu | Bir bileşenin hatasının ilgisiz akışları engellemesini önler. | Kategori hatası ayrı mesaj, yeniden deneme ve temizleme seçenekleriyle gösterilir. | Pekiştirme |

## Kavram ayrımları

Disabled alan ve Submit Guard istemci davranışını güvenli hale getirir; backend yetkilendirmesinin yerine geçmez. Dirty taslağın version'ı korunur; temiz form güncel sunucu verisini kullanabilir. Client-side Filtering öğrenme karşılaştırmasıdır, ND-034 uygulaması değildir. Debounce, kayıtlı filtreler ve performans optimizasyonu uygulanmış sayılmaz.

[README](../../README.md) · [Günlük rapor](../workdays/day-018.md) · [Önceki sözlük](day-017-glossary.md)
