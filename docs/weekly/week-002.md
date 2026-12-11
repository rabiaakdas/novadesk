# Hafta 002 — Ürün geliştirme, oturum güvenliği ve regresyon

## Dönem ve kayıt ilkeleri

**7–11 Aralık 2026; 5 iş günü (Day 005–009), 40 saat planlanan mesai.** Günlük sekiz saatlik plan gerçek çalışma süresi ölçümü değildir. İkinci hafta görev yoğunluğu azaltılmıştır; çalışma saatleri tahmin edilmemiştir. NovaSoft Teknoloji kurgusal şirket, çalışma ise yapay zekâ destekli profesyonel yazılım mühendisliği simülasyonudur.

Önceki günlük raporlar, mevcut Git merge kayıtları ve QA-003 kanıtları karşılaştırıldı. Testler bu haftalık belgeleme için yeniden çalıştırılmadı. Otomatik sayılar yerel test paketlerine, manuel sonuçlar kullanıcı bildirimlerine dayanır. Uzak CI sonuçları önceki günlerin doğrulama kayıtlarıdır; yerel test sayıları uzak CI sayımı gibi sunulmaz.

## Tamamlanan çalışmalar ve teslimler

| Gün | Tamamlanan çalışma | Günlük kayıt |
|---|---|---|
| 005 — 7 Aralık | ND-010 teknik borç değerlendirmesi; ND-011 detay API ve frontend optimizasyonu | [Gün 5](../workdays/day-005.md) |
| 006 — 8 Aralık | ND-012 Internal Notes backend/frontend, veri görünürlüğü ve concurrency | [Gün 6](../workdays/day-006.md) |
| 007 — 9 Aralık | ND-013 kişisel Watchlist backend/frontend, idempotency ve kullanıcı izolasyonu | [Gün 7](../workdays/day-007.md) |
| 008 — 10 Aralık | EDU-004; ND-014 analiz; ND-015 merkezi session scope; plan dışı ND-020 NuGet düzeltmesi | [Gün 8](../workdays/day-008.md) |
| 009 — 11 Aralık | QA-003 genel regresyon, manuel E2E, teknik borç ve haftalık değerlendirme | [Gün 9](../workdays/day-009.md) |

ND-010 değerlendirmesinin tamamlanması bütün teknik borçların kapandığı anlamına gelmez. ND-014 analizinde doğrulanan B1/B2 ND-015 ile ele alındı; B3/B4 ve R1–R4 için açık takipler sürer. ND-012 ve ND-013 başlangıçta daha dar günlük kapsamlarla planlandı; kullanıcı kararıyla frontend aşamaları da aynı gün tamamlandı.

| PR | Konu | Git geçmişindeki merge |
|---|---|---|
| [#8](https://github.com/rabiaakdas/novadesk/pull/8) | ND-011 | `6904d48` |
| [#9](https://github.com/rabiaakdas/novadesk/pull/9) | ND-012 | `442a10a` |
| [#10](https://github.com/rabiaakdas/novadesk/pull/10) | ND-013 | `ceb898e` |
| [#11](https://github.com/rabiaakdas/novadesk/pull/11) | ND-015 ve ND-020 | `0a25558` |

Dört PR main geçmişinde birleşmiştir. CI #28'in NuGet güvenlik hatasıyla başarısız olması haftalık kaydın parçasıdır; düzeltme sonrası #29/#30 başarılıdır. Gün 8 dokümantasyon commit'i 8118114 için CI #31 başarılı olarak QA-003 başlangıcında doğrulandı. Bu belgeleme sırasında yeni uzak CI çalıştırılmadı.

## Otomatik regresyon gelişimi

| Gün | Backend | Frontend | API/PostgreSQL | Toplam | Önceki güne göre artış |
|---|---:|---:|---:|---:|---:|
| Day 004 referansı | 120 | 269 | 631 | 1020 | — |
| Day 005 | 133 | 276 | 697 | 1106 | 86 |
| Day 006 | 145 | 300 | 771 | 1216 | 110 |
| Day 007 | 161 | 336 | 891 | 1388 | 172 |
| Day 008 | 161 | 370 | 891 | 1422 | 34 |
| Day 009 | 161 | 370 | 891 | 1422 | 0 |

Günlük raporlarla sayısal çelişki bulunmadı. Hafta sonu ile Day 004 arasındaki artış **402 kontrol (%39,4)**: backend **41**, frontend **101**, API/PostgreSQL **260**. Hesap 1422 − 1020 ve 402 / 1020 × 100 şeklindedir; günlük paket toplamları birbirine eklenmedi. ND-015/020 tekrar koşuları ve QA-003 yeniden çalıştırması yeni test değildir. Test sayısındaki artış code coverage artış yüzdesi veya bağımsız beceri puanı değildir.

### Manuel ve ek HTTP kontrolleri

| Gün | Kullanıcı tarafından bildirilen manuel kabul | Ek HTTP/proxy |
|---|---:|---:|
| Day 005 | 10/10 | 16/16 |
| Day 006 | 13/13 | 36/36 |
| Day 007 | 14/14 | 51/51 |
| Day 008 | 8/8 | Ayrı ek paket raporlanmadı |
| Day 009 | 15/15 | 6/6 |

**Haftalık manuel toplam 60/60**: 10 + 13 + 14 + 8 + 15. Bu toplam kontrol uygulamalarını sayar; 60 benzersiz senaryo veya otomatik tarayıcı kanıtı değildir. Ek HTTP kontrolleri ana regresyon gelişim tablosundan ayrıdır. Day 009 toplamı **1443/1443 = 1422 regresyon + 6 HTTP + 15 manuel**; Day 008'in 1430 toplamıyla karşılaştırırken farklı manuel/ek kontrol adetleri dikkate alınmalıdır.

QA-003 son koşusunda başarısız/atlanan kontrol yok; backend build 0 hata/0 uyarı, frontend typecheck/lint/build başarılı, EF pending model changes yok. Dört DB flag'i etkin ve direct/transitive NuGet taraması bilinen açık bildirmedi. Docker 3/3 healthy; QA-003 rebuild/restart yapmadı. Bu son durum haftanın her anında tüm işlemlerin başarılı olduğu iddiası değildir.

## Haftalık teknik kazanımlar

| Alan | NovaDesk karşılığı ve sınır |
|---|---|
| Backend performans optimizasyonu | ND-011 includeHistory=false geçmiş SELECT'ini atlar; varsayılan sözleşme korunur. |
| Overfetching / Payload Optimization | Aynı sentetik talepte gövde %54,32 küçüldü; süreler dalgalandı, genel production hızlanması iddia edilmez. |
| Internal Notes / Data Isolation | Müşteriye açık yorum/geçmiş/version alanlarını etkilemeden ayrı not modeli ve rol/kaynak yetkisi; kilitleme ile kapatma yarışı. |
| Watchlist / Idempotency | Composite PK/FK, ON CONFLICT DO NOTHING ve kullanıcı kapsamlı ExecuteDeleteAsync; tekrar isteklerinde yan etki büyümez. |
| Frontend Cache Management | Tenant/kullanıcı/rol kapsamlı anahtarlar, hedefli invalidation ve oturum korumaları; genel callback borcu devam eder. |
| Session Scope / Generation | Eski API işlemi başlangıç kapsamını korur; aynı kullanıcıyla yeniden login bile yeni generation oluşturur. |
| Authentication Concurrency | JavaScript state'i, backend session ve cookie davranışı ayrıldı; kontrollü deneyler gerçek tarayıcı ispatı sayılmadı. |
| Single Flight / Fail-Closed | Generation kapsamında refresh paylaşımı; cookie sırası belirsizken mevcut JS bağlamında güvenli ret. |
| NuGet Security | Direct/transitive ayrımı, yamalı sürüm ve direct override; audit ve TreatWarningsAsErrors korunur. |
| CI Failure Analysis | Başarısız #28, güvenlik düzeltmesi ve sonraki başarılar ayrı kanıtlarla izlendi. |
| Regression / Quality Management | Birim, gerçek API/DB, HTTP ve manuel kanıtlar ayrıldı; tekrar koşular yeni test sayılmadı. |

Bu teknik çalışmaların tamamlanması, geliştiricinin her kavramı bağımsız uygulayabildiğinin ölçümü değildir. Kod uygulamalarında Codex desteği kullanılmıştır; öğrenilenleri pekiştirme ihtiyacı kişisel değerlendirmede korunur.

## Açık teknik borçlar ve riskler

| Kayıt | Hafta sonu durumu |
|---|---|
| ND-016 | Mutation callback ve cache izolasyonu açık |
| ND-017 | Logout, rotation ve cookie yarışları açık |
| ND-018 | Çoklu sekme oturum koordinasyonu açık |
| ND-019 | Refresh hata yönetimi ve dayanıklılık açık |
| ND-021 | Yerel .NET SDK/runtime güvenlik bakımı açık |
| ND-008 | ESLint destek süresi ve esbuild postinstall/allowScripts uyarıları takipte |

Önceki circular dependency, etiket adı Last Write Wins, count/liste snapshot tutarlılığı, büyük offset pagination maliyeti, özel not commit sonrası yazar sorgusu riski ve tekrarlanan sayfa boyutu sabiti korunur. Gerçek tarayıcı otomasyonu, çoklu sekme/Set-Cookie yarışları, yük testi, tam yedek geri yükleme, ekran okuyucu ve production doğrulaması tamamlanmadı. Sentetik kayıtlar yerel DB'de kaldı. Sunucuya ulaşmış mutation oturum değişince otomatik rollback olmaz; fail-closed reload veya çoklu sekme için eksiksiz çözüm değildir.

## Haftalık kişisel değerlendirme

- Genel verim: Memnun.
- İlk haftaya göre gelişim: Evet.
- Zorlanılan konu: Öğrenilen bilgileri pekiştirmek.
- İş hayatına hazırlık açısından fayda: Evet.
- Üçüncü hafta: İlk haftadaki çalışma yoğunluğuna dönülmesi değerlendirilecek. Kesin karar hafta sonunda verilecek.

Bunlar kullanıcının öz değerlendirmesidir. Gerçek mesai süresi, yeni bir bağımsız yeterlilik ölçümü veya doğrulanmamış mentor puanı eklenmedi.

## Üçüncü hafta taslak planı — 14–18 Aralık 2026

| Gün | Tarih | Taslak odak |
|---|---|---|
| Day 010 | 14 Aralık | ND-021 ve ND-016 |
| Day 011 | 15 Aralık | ND-017 |
| Day 012 | 16 Aralık | ND-018 |
| Day 013 | 17 Aralık | ND-019 |
| Day 014 | 18 Aralık | Haftalık regresyon ve değerlendirme |

**Plan henüz kesinleşmedi.** Görevler başlatılmış veya teslim tarihi taahhüt edilmiş değildir. İş yoğunluğu ve nihai dağılım hafta sonu kararına bağlıdır.

[README](../../README.md) · [Gün 9](../workdays/day-009.md) · [Gün 9 sözlüğü](../learning/day-009-glossary.md) · [Test yaklaşımı](../testing.md)
