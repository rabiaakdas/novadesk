# İş günü 020 — Teknik kavramlar sözlüğü

Tarih: 28 Aralık 2026. [Günlük rapor](../workdays/day-020.md) kapsamında **16 kavram: 9 yeni odak, 7 pekiştirme**.

Yeni odak, bu günlükte ayrı ele alınan kavramdır; ilk öğrenme anı veya bağımsız yeterlilik iddiası değildir. [Gün 4](day-004-glossary.md) Refetch/cache, [Gün 13](day-013-glossary.md) hata izolasyonu, [Gün 15](day-015-glossary.md) retry/recovery ve [Gün 18](day-018-glossary.md) yardımcı sorgu hata yönetimi temel alınarak ilişkili kavramlar pekiştirme sayıldı. Koşullu sorgu önceki rol bazlı fetching bilgisinin pekiştirmesidir; yeni bir auth mekanizması değildir.

## Sorgu bağımlılıkları

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Independent Query | Bağımsız sorgu | Sonucu başka bir yardımcı sorgunun başarısını beklemek zorunda olmayan sorgudur. | Talep detayı categories ve agents sonucundan bağımsız gösterilir. | Yeni odak |
| Dependent Query | Bağımlı sorgu | Çalışmak için başka veriye veya koşula ihtiyaç duyan sorgudur. | Veri bağımlılığı ile tüm ekranı yardımcı sorgulara bağlamak arasındaki fark incelendi. | Yeni odak |
| Parallel Queries | Paralel sorgular | Birbirini beklemesi gerekmeyen isteklerin birlikte ilerlemesidir. | Talep ve yardımcı katalogların ayrı loading/error durumları bulunur. | Yeni odak |
| Critical Query | Kritik sorgu | Ana ekran içeriği için gerekli sorgudur. | Ana talep verisi yoksa tam ekran loading/error kullanılır. | Yeni odak |
| Non-critical Query | Yardımcı sorgu | Ana içerik için zorunlu olmayan, belirli işlevleri destekleyen sorgudur. | Personel kataloğu başarısız olsa da mevcut assignee gösterilebilir. | Yeni odak |
| Conditional Query | Koşullu sorgu | Sorguyu yalnız uygun koşullarda çalıştırır. | Customer rolünde agents sorgusu enabled koşuluyla kapatılır. | Pekiştirme |
| Render Coupling | Render bağımlılığı | Bir ekranın gösterilmesini ilgisiz veri sonuçlarına bağlamaktır. | Üç sorgunun da başarılı olmasını bekleyen detay koşulu ayrıştırıldı. | Yeni odak |

## Hata ve toparlanma

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Partial Failure | Kısmi hata | İşlemlerin bir kısmı başarısızken diğerlerinin kullanılabilir olmasıdır. | Kategori hatası yorum veya geçmiş kullanımını tek başına engellemez. | Yeni odak |
| Fault Isolation | Hata izolasyonu | Hatanın etkisini ilgili işlevle sınırlar. | Agents hatası yalnız yeni atama alanında ele alınır. | Pekiştirme |
| Graceful Degradation | Kontrollü işlev azaltımı | Yardımcı işlev kaybında ana kullanımın sürmesidir. | Detay görünür kalırken güvenli olmayan düzenleme/atama engellenir. | Pekiştirme |
| Query Retry | Sorguyu yeniden deneme | Başarısız veri isteğini tekrar çalıştırmaktır. | Türkçe retry butonları ilgili katalog sorgusunu yeniden getirir; auth retry politikası değişmedi. | Pekiştirme |
| Recovery | Toparlanma | Hata sonrası uygun koşullar sağlanınca işlevin yeniden kullanılabilmesidir. | Katalog düzeldiğinde form taslağı ve başlangıç version kaybolmadan devam edilir. | Pekiştirme |

## Cache, seçenekler ve doğrulama

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Background Refetch | Arka planda yeniden getirme | Mevcut veri gösterilirken güncel veriyi istemektir. | Refetch ana detayı veya dirty formu sıfırlamaz. | Pekiştirme |
| Cached Data | Önbellekteki veri | Önceki başarılı isteğin tutulan sonucudur; yeni hatada hâlâ bulunabilir. | agents.data bulunması tek başına yeni atama için yeterli kabul edilmez. | Pekiştirme |
| Duplicate Option | Tekrarlanan seçenek | Aynı değere sahip birden fazla select seçeneğidir. | Hata durumunda cached katalog ile disabled mevcut kişi seçeneğinin çakışması giderildi. | Yeni odak |
| Network Request Blocking | Ağ isteğini engelleme | İsteklerin ulaşmamasını sağlayarak hata durumunu gözlemleme yöntemidir. | Yardımcı katalog kesintisi senaryosuyla ilişkilidir; otomatik tarayıcı ağ engellemesi yapıldığı iddia edilmez. | Yeni odak |

[README](../../README.md) · [Günlük rapor](../workdays/day-020.md) · [Önceki sözlük](day-019-glossary.md)
