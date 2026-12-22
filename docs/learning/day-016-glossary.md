# İş günü 016 — Teknik kavramlar sözlüğü

Tarih: 22 Aralık 2026. [Gün 16 raporu](../workdays/day-016.md), beş audit raporu ve PLAN-001 kapsamına dayanır. Kaynak kod yeniden incelenmedi.

**5 kategoride 25 kavram.** Kavramların bugünkü kullanım bağlantısı açıklanır; kişinin ilk öğrenme anı veya bağımsız teknik yeterliliği hakkında çıkarım yapılmaz. Önceki bütün sözlükler taranmadığından kesin yeni/tekrar sayısı üretilmedi. Backlog Refinement, Risk Assessment ve Definition of Done, [Gün 14 sözlüğündeki](day-014-glossary.md) açıklamaların bu çalışmada pekiştirilmesidir.

## Denetim ve kanıt

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı |
|---|---|---|---|
| Technical Audit | Teknik denetim | Sistemi belirli ölçütlerle inceleyip kanıtlı bulgu üretme çalışmasıdır. | AUDIT-001–004 teknik alanları kapsadı; düzeltme yapılmadı. |
| Static Analysis | Statik inceleme | Uygulamayı çalıştırmadan kaynak ve yapılandırma üzerinden davranış değerlendirmesidir. | Kod yolları incelendi; runtime başarısı veya performans kanıtı üretilmedi. |
| Evidence-Based Finding | Kanıta dayalı bulgu | Gözlemi ilgili kaynak ve sınırlarıyla ilişkilendirir. | Kod kanıtı, olası etki ve doğrulama eksikliği ayrıldı. |
| Potential Risk | Potansiyel risk | Belirli koşullarda ortaya çıkabilecek olumsuz sonuçtur; gerçekleşmiş hata olmak zorunda değildir. | Concurrency ve büyük veri etkileri deneysel doğrulama gerektiren işler olarak tutuldu. |
| Validation Boundary | Doğrulama sınırı | Bir incelemenin hangi sonuçları desteklediğini ve hangilerini kanıtlamadığını belirtir. | Test, gerçek tarayıcı, yük ve production kontrolleri yapılmış sayılmadı. |

## Ürün analizi ve öncelik

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı |
|---|---|---|---|
| Product Gap Analysis | Ürün eksikliği analizi | Mevcut yeteneklerle kullanıcı ihtiyacı arasındaki farkları değerlendirir. | 22 ürün adayı üretildi; tümü bug veya zorunlu özellik değildir. |
| Feature Inventory | Özellik envanteri | Ürünün mevcut işlevlerini, ekranlarını ve rol yeteneklerini topluca gösterir. | Backend/API ve frontend karşılıkları ayrıldı. |
| MoSCoW Prioritization | MoSCoW önceliklendirmesi | Must Have temel, Should Have önemli, Could Have opsiyonel, Won't Have Now şimdilik ertelenmiş kapsamı belirtir. | Sınıflar ürün önerisidir; müşteri onayı veya sprint taahhüdü değildir. |
| User Value | Kullanıcı değeri | Bir işin kullanıcı ihtiyacına ve kullanım sonucuna katkısıdır. | Teknoloji eklemek yerine hesap kurtarma, bulunabilirlik ve destek iş akışları değerlendirildi. |
| Risk Assessment | Risk değerlendirmesi | Olasılık, etki, mevcut koruma ve kanıt sınırlarını birlikte değerlendirir. | P0–P3 teknik önceliği ürünün MoSCoW sınıfından ayrı tutuldu; pekiştirme. |

## Backlog ve izlenebilirlik

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı |
|---|---|---|---|
| Master Backlog | Ana iş listesi | Farklı kaynaklardan gelen işleri tek, yönetilebilir kayıt altında toplar. | 55 benzersiz görev kartı oluşturuldu. |
| Backlog Refinement | İş listesini netleştirme | İşleri kapsam, kabul, öncelik ve bağımlılıklar açısından açıklığa kavuşturur. | İlişkili bulgular birleştirildi; tamamlanmış işler yeniden açılmadı; pekiştirme. |
| Traceability | İzlenebilirlik | Bir gereksinim veya bulgunun görev ve doğrulama sonucuyla ilişkisinin takip edilebilmesidir. | 58 audit ID'si görevlerle eşlendi. |
| Traceability Matrix | İzlenebilirlik matrisi | Kaynak maddeler ile teslim görevleri arasındaki bağlantıları tablolaştırır. | Audit Summary tablosu; bir audit birden fazla göreve ayrılabilir. |
| Stable Identifier | Kalıcı kimlik | Bir kaydın başlığı veya durumu değişse de referansının korunmasıdır. | Beş mevcut ID korundu; ND-027–076 aralığı ayrıldı. |

## Yol haritası ve iş tanımı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı |
|---|---|---|---|
| Development Roadmap | Geliştirme yol haritası | İşlerin amaçlarını, bağımlılıklarını ve ilerleme yaklaşımını düzenler. | Sekiz paket oluşturuldu; sabit tarihli sprint planı değildir. |
| Dependency | Bağımlılık | Bir işin karar veya çıktısının başka bir işe ihtiyaç duymasıdır. | Tasarım eşgüdümü ile bitiş bağımlılığı ayrıldı; gereksiz bekleme döngüsü oluşturulmadı. |
| Acceptance Criteria | Kabul kriterleri | Bir görevin beklenen sonucu karşıladığını gösterecek somut koşullardır. | Her görev kartında bulunur; henüz çalıştırılmış test sonucu değildir. |
| Definition of Done | Tamamlanma ölçütleri | İşlerin kapatılmasında kullanılan ortak kalite ve teslim kurallarıdır. | Birleşik görevin bir kısmı bitince bütün audit maddeleri kapanmış sayılmaz; pekiştirme. |
| Effort Estimate | İş yükü tahmini | İşin yaklaşık emek gereksinimini ifade eder. | Kişi-gün aralıkları gerçek süre veya kesin teslim tarihi değildir. |

## Teknik borç ve production hazırlığı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı |
|---|---|---|---|
| Technical Debt | Teknik borç | Bakım ve değişiklik maliyetini artıran, takip edilmesi gereken sınırlamalardır. | Circular dependency ve sorgu/pagination sınırları mevcut kayıtlarla korundu. |
| Production Readiness | Canlı kullanıma hazırlık | Yazılımın güvenli dağıtım, işletim ve kurtarma ihtiyaçlarını karşılayabilmesidir. | Çalışan Development Compose veya healthy servisler tek başına yeterli görülmedi. |
| Release Gate | Yayın kabul kapısı | Teslimden önce kanıtlanması gereken koşuldur. | TLS/secrets, minimum DB yetkisi, restore ve kritik akışlar ayrı kapılardır. |
| Disaster Recovery | Felaket sonrası kurtarma | Büyük kesintiden sonra hizmet ve verinin geri kazanılmasını planlar. | Tam restore provası açık kaldı; arşiv listelemek restore kanıtı değildir. |
| Least Privilege | En az ayrıcalık | Bir bileşene yalnız görevi için gerekli yetkilerin verilmesidir. | Migration ve runtime DB rolleri ayrımı planlandı; uygulanmış sayılmadı. |

## Kavram ayrımları

- Audit maddesi, backlog görevi ve test kontrolü aynı ölçü değildir: 58 madde 55 görevle izlenebilir hale getirildi.
- Kaynak kod kanıtı kontrollü runtime deneyi yerine geçmez; risk bulunması canlı hatanın gerçekleştiğini kanıtlamaz.
- Acceptance Criteria göreve özgüdür; Definition of Done ortak kapanış standardıdır.
- MoSCoW ürün kapsamını, teknik öncelik risk/aciliyeti ifade eder.
- Roadmap yol gösterir; kişinin çalışma süresini ölçmez ve kesin sprint takvimi oluşturmaz.
- Production kapısının yazılması, gerekli kanıtın toplandığı anlamına gelmez.

[README](../../README.md) · [Gün 16 raporu](../workdays/day-016.md) · [Önceki sözlük](day-015-glossary.md) · [Master Backlog](../planning/master-backlog.md) · [Roadmap](../planning/development-roadmap.md) · [Audit Summary](../audits/audit-summary.md)
