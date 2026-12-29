# İş günü 021 — Teknik kavramlar sözlüğü

Tarih: 29 Aralık 2026. [Günlük rapor](../workdays/day-021.md) kapsamında **15 kavram: 11 yeni odak, 4 pekiştirme**.

Yeni odak, günlükte ayrıca ele alınan konudur; ilk öğrenme anı veya bağımsız yeterlilik iddiası değildir. Önceki sözlüklerin ilgili terim satırları karşılaştırıldı. [Gün 19](day-019-glossary.md) Semantic Correctness temelindeki iş anlamı/uyuşmazlık, [Gün 13](day-013-glossary.md) Test Mocking temelindeki Mock Data ve [Gün 3](day-003-glossary.md) Responsive Layout temelindeki kabul kontrolü pekiştirme sayıldı.

## Metrik ve iş anlamı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Metric | Metrik / ölçüm | Bir durumu veya olayı sayısal olarak ifade eder. | Dashboard total alanı görünür taleplerin sayısını verir. | Yeni odak |
| KPI | Temel performans göstergesi | Bir iş hedefini değerlendirmek için seçilmiş, tanımı ve hedefi belli ölçümdür. | Mevcut durum sayaçları için hedef tanımlanmadı; yeni KPI geliştirilmedi. | Yeni odak |
| Business Semantics | İş anlamı | Veri ve işlemlerin kullanıcı açısından ne ifade ettiğidir. | Open sayısının ilk yanıt bekleyen talepler anlamına gelmediği ayrıştırıldı. | Pekiştirme |
| Semantic Mismatch | Anlam uyuşmazlığı | Etiketin anlattığı şey ile gerçek hesabın farklı olmasıdır. | İlk yanıtı bekleyen açıklaması Açık durumundaki talepler olarak düzeltildi. | Pekiştirme |
| Aggregation | Toplulaştırma | Birden fazla kaydı veya sayısal sonucu tek özet değerde birleştirir. | Birleşik kart resolved + closed toplamını göstermeye devam eder. | Yeni odak |
| Metric Scope | Metrik kapsamı | Ölçüme hangi kullanıcı, tenant veya kayıt kümesinin girdiğini tanımlar. | Customer kendi taleplerini; personel kendi tenant taleplerini sayar. | Yeni odak |
| Metric Definition | Metrik tanımı | Ölçümün adı, koşulu, kapsamı ve anlamının açık tarifidir. | Urgent ve Closed olmayan kayıtlar acil talep hesabının tanımıdır. | Yeni odak |

## Durum, olay ve zaman

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Status-based Metric | Durum bazlı metrik | Kayıtların mevcut durumlarına göre hesaplanır. | open yalnız Open; inProgress yalnız InProgress durumunu sayar. | Yeni odak |
| Event-based Metric | Olay bazlı metrik | Bir olayın gerçekleşmesine veya zamanına göre ölçüm yapar. | İlk yanıt olayı durum sayacından çıkarılamaz; bu görevde yeni olay metriği eklenmedi. | Yeni odak |
| Time Scope | Zaman kapsamı | Ölçümün hangi tarih aralığını kapsadığını belirler. | Tarih filtresi olmayan dashboard için bugünkü yerine güncel durum özeti yazıldı. | Yeni odak |

## Regresyon ve kabul

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Parameterized Testing | Parametreli test | Aynı kontrol mantığını farklı girdilerle çalıştırır. | Üç rol ve boş/dolu veri kombinasyonları altı test üretir. | Yeni odak |
| Mock Data | Kontrollü test verisi | Gerçek servis yerine senaryoyu sınamak için verilen örnek veridir. | Query sonucu kontrollü sayaçlarla sağlandı; gerçek backend testi sayılmaz. | Pekiştirme |
| Zero-value Scenario | Sıfır değer senaryosu | Hiç kayıt veya sonuç olmadığında davranışı sınar. | Boş veriyle kartların sıfır ve dağılım oranlarının yüzde sıfır olması kontrol edildi. | Yeni odak |
| Semantic Regression Testing | Anlamsal regresyon testi | Hesapla kullanıcıya gösterilen anlam arasındaki uyumun bozulmadığını sınar. | Türkçe başlıklar yanında değişmeyen sayaçlar ve acil açıklaması doğrulandı. | Yeni odak |
| Responsive Testing | Ekran boyutuna uyum testi | Farklı ekran genişliklerinde yerleşim ve kullanılabilirliği kontrol eder. | Uzun birleşik kart başlığı mobil görünümü kullanıcı tarafından kabul edildi. | Pekiştirme |

## Kapsam ayrımı

KPI, Event-based Metric ve Time Scope kavramlarının incelenmesi yeni KPI, ilk yanıt ölçümü veya tarih filtresi geliştirildiği anlamına gelmez. ND-057 mevcut hesapları koruyan metin düzeltmesidir. Mock sonuçlar canlı API veya tarayıcı kanıtı değildir; responsive kabul kullanıcı bildirimiyle ayrılır.

[README](../../README.md) · [Günlük rapor](../workdays/day-021.md) · [Önceki sözlük](day-020-glossary.md)
