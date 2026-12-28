# İş günü 019 — Teknik kavramlar sözlüğü

Tarih: 25 Aralık 2026. [Günlük rapor](../workdays/day-019.md) kapsamında **7 kavram: 3 yeni odak, 4 pekiştirme**.

Yeni odak, bu günlükte ayrı ele alınan kavramdır; ilk öğrenme anı veya bağımsız yeterlilik iddiası değildir. Önceki sözlüklerin ilgili terim satırları karşılaştırıldı. [Gün 3](day-003-glossary.md) içindeki DTO, Projection, Data Minimization ve Separation of Concerns aynı temelin pekiştirmesidir.

## Kimlik ve iş anlamı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Entity Identity | Varlık kimliği | Bir kaydın kim olduğunu belirleyen kalıcı kimliktir; güncel uygunluk koşulundan ayrıdır. | Atanmış personelin kimliği aktif katalogda bulunmasa da korunur. | Yeni odak |
| Eligibility | Uygunluk | Bir işlemin hedefi olabilmek için gereken güncel şartlardır. | Pasif veya uygun olmayan personel yeni atama seçeneklerine eklenmez. | Yeni odak |
| Semantic Correctness | Anlamsal doğruluk | Gösterilen bilginin gerçek iş durumunu doğru ifade etmesidir. | Atama kimliği varken personel bulunamaması Atama bekliyor şeklinde sunulmaz. | Yeni odak |
| Separation of Concerns | Sorumluluk ayrımı | Farklı amaçları ayrı veri ve işlem sorumluluklarıyla yönetmektir. | Mevcut atama gösterimi ile atanabilir personel seçimi ayrılır. | Pekiştirme |

## API ve veri sınırı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Response DTO | Yanıt veri aktarım nesnesi | API yanıtında paylaşılacak alanları açıkça tanımlar. | Tenant kapsamlı assignee bilgisi detay yanıtına taşınır. | Pekiştirme |
| Data Projection | Veri alanı seçimi | Kaynağın tamamı yerine gereken alanları seçer. | Personelin yalnız gösterim için gerekli bilgileri döndürülür. | Pekiştirme |
| Data Minimization | Veri minimizasyonu | İşlev için gerekenden fazla veri paylaşmamaktır. | Mevcut atama gösterimi gereksiz kullanıcı bilgilerini açmaz. | Pekiştirme |

[README](../../README.md) · [Günlük rapor](../workdays/day-019.md) · [Önceki sözlük](day-018-glossary.md)
