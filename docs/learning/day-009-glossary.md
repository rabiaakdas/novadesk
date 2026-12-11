# İş günü 009 — Teknik kavramlar sözlüğü

Tarih: 11 Aralık 2026. [Gün 9 raporu](../workdays/day-009.md) ve [hafta kapanışı](../weekly/week-002.md) temel alınmıştır. Yeni ürün geliştirmesi yerine QA-003 regresyonu, kanıt değerlendirme ve planlama kavramlarına odaklanılır.

**5 kategoride 29 kavram: 4 yeni odak, 25 pekiştirme.**

Önceki sekiz sözlükteki terim satırları karşılaştırıldı. Yeni odak, bu belge dizisinde ilk kez ayrı başlıkla ele alınan kavramdır; kişinin ilk öğrenme anını veya bağımsız yeterliliğini kanıtlamaz. Teknik risk ve süre ayrımı önceki raporlarda da vardır; burada Residual Risk, Risk Assessment, Tentative Plan ve Planned Effort adıyla ayrıca tanımlanır. Kullanılmamış bir test sistemi veya yeni özellik uygulanmış gibi gösterilmez.

[Önceki sözlük](day-008-glossary.md) · [Gün 7](day-007-glossary.md) · [Gün 6](day-006-glossary.md) · [Gün 5](day-005-glossary.md) · [Gün 4](day-004-glossary.md) · [Gün 3](day-003-glossary.md) · [Gün 2](day-002-glossary.md) · [Gün 1](day-001-glossary.md)

## 1. Regresyon ve test kanıtları

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Regression Test | Gerileme testi | Mevcut davranışın değişiklikler sonrasında korunmasını sınar. | QA-003 mevcut 1422 kontrolü tekrar çalıştırdı; yeni test eklemedi. | Pekiştirme |
| Baseline | Karşılaştırma başlangıcı | Değişimi ölçmek için seçilen referanstır. | Haftalık artış Day 004 toplamı 1020 üzerinden hesaplandı. | Pekiştirme |
| Test Count / Coverage | Test sayısı ve kapsam | Kontrol adedi ile kod/davranış kapsamı farklı ölçülerdir. | 402 artış, yüzde 39,4 code coverage artışı değildir. | Pekiştirme |
| Test Report | Test raporu | Sonuçları, koşulları ve sınırları kayıt altına alır. | TRX, Node çıktısı ve smoke logları ayrı kanıtlardır. | Pekiştirme |
| Assertion | Doğrulama koşulu | Gerçek sonuçla beklenen sonucu karşılaştırır. | Negatif senaryoda beklenen 403 veya 409 başarı sayılır. | Pekiştirme |
| Test Fixture | Test verisi ve düzeni | Senaryoyu çalıştırmak için hazırlanan kontrollü ortam/veridir. | Smoke yeni sentetik kayıtlar oluşturur; yerel DB sıfırlanmaz. | Pekiştirme |

## 2. Entegrasyon ve manuel doğrulama

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Integration Test | Entegrasyon testi | Bileşenlerin birlikte çalışmasını sınar. | 891 API/PostgreSQL kontrolü gerçek backend ve DB kullanır. | Pekiştirme |
| End-to-End Acceptance | Uçtan uca kabul | Kullanıcı akışının kabul beklentilerini karşılamasını değerlendirir. | 15 manuel E2E kullanıcı tarafından bildirildi; senaryo ayrıntısı uydurulmadı. | Pekiştirme |
| Manual Testing | Manuel test | İnsan tarafından uygulanan kontrol sürecidir. | Haftalık 60 uygulama benzersiz otomatik senaryo değildir. | Pekiştirme |
| Test Double | Test alternatifi | Bağımlılığı kontrollü bir nesneyle temsil eder. | Frontend fetch stub testleri gerçek DOM/cookie sırasını kanıtlamaz. | Pekiştirme |
| Reverse Proxy | Ters vekil | İstemci isteğini arka servise iletir. | Frontend üzerinden login, liste ve logout gerçek HTTP ile kontrol edildi. | Pekiştirme |
| Opt-in Test | Açık etkinleştirilen test | Ek koşul/flag ile devreye giren kontrol grubudur. | HISTORY, TAG, INTERNAL_NOTES ve WATCHLIST DB_CHECKS birlikte açıktı. | Pekiştirme |

## 3. Kalite ve güvenlik kontrolleri

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Type Checking | Tip denetimi | Tip sözleşmelerini derleme aşamasında kontrol eder. | Frontend typecheck geçti; çalışma zamanı bütünlüğünün tek başına kanıtı değildir. | Pekiştirme |
| Linting | Statik kural denetimi | Kaynak kodunu belirlenmiş kurallara göre inceler. | ESLint mevcut kodda geçti; bağımlılık uyarılarının kapandığı anlamına gelmez. | Pekiştirme |
| Build | Derleme | Kaynakları çalıştırılabilir/dağıtılabilir çıktıya dönüştürür. | Release backend 0 hata/0 uyarı; frontend production build başarılı. | Pekiştirme |
| NuGet Audit | NuGet güvenlik taraması | Paketleri bilinen güvenlik bildirimleriyle karşılaştırır. | İki projede direct/transitive bilinen açık bildirilmedi; ND-021 kapanmadı. | Pekiştirme |
| Health Check | Sağlık kontrolü | Servisin belirlenen sağlık koşulunu karşılamasını yoklar. | Üç servis healthy; yük veya tüm iş akışları için garanti değildir. | Pekiştirme |
| Model Snapshot | Model anlık görüntüsü | EF modelinin migration geçmişindeki temsilidir. | Pending model changes kontrolü mevcut modelde fark bulmadı; yeni migration üretilmedi. | Pekiştirme |

## 4. Risk ve teknik borç değerlendirmesi

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Technical Debt | Teknik borç | Bakım veya tasarım açısından ileride ele alınacak yüktür. | Circular dependency ve önceki bakım maddeleri korunur. | Pekiştirme |
| Residual Risk | Kalan risk | Mevcut kontrollerden sonra hâlâ çözümlenmemiş risktir. | Başarılı QA-003, ND-016–019 yarışlarını ortadan kaldırmaz. | Yeni odak |
| Risk Assessment | Risk değerlendirmesi | Olası etkinin ve mevcut kanıtların birlikte değerlendirilmesidir. | Doğrulanmamış cookie/multitab davranışı başarı olarak raporlanmadı; sayısal risk puanı verilmedi. | Yeni odak |
| Scope Control | Kapsam denetimi | Çalışmayı yetkilendirilen sınırlar içinde tutar. | Regresyon sırasında otomatik düzeltme ve gereksiz rebuild yapılmadı. | Pekiştirme |
| Evidence-based Reporting | Kanıta dayalı raporlama | İddianın dayanağını ve belirsizliğini belirtir. | Yerel test, uzak CI ve kullanıcı manuel bildirimi ayrı sunulur. | Pekiştirme |

## 5. Haftalık planlama ve teslim

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Retrospective | Geriye dönük değerlendirme | Çalışma sürecini ve iyileştirme ihtiyaçlarını gözden geçirir. | İkinci hafta verimi ve bilgileri pekiştirme ihtiyacı değerlendirildi. | Pekiştirme |
| Backlog | İş listesi | Açık veya planlanmış işlerin kayıtlı listesidir. | ND-021 ve ND-016–019 üçüncü hafta taslağında; tamamlanmış değiller. | Pekiştirme |
| Tentative Plan | Taslak plan | Kararlaştırılmadan önce değişebilen görev dağılımıdır. | 14–18 Aralık planı hafta sonu kararına bağlıdır. | Yeni odak |
| Planned Effort | Planlanan emek/süre | İş için ayrılması öngörülen süredir; ölçülen süre değildir. | 5 gün ve 40 saat planlandı; fiilî çalışma saati hesaplanmadı. | Yeni odak |
| CI | Sürekli entegrasyon | Değişiklikleri otomatik doğrulama akışından geçirir. | 8118114 için CI #31 başarılı; QA-003 yeni uzak CI başlatmadı. | Pekiştirme |
| Working Tree | Çalışma ağacı | Repository dosyalarının mevcut yerel durumudur. | QA-003 sonunda temizdi; bu belgeleme sonunda dört doküman değişikliği vardır. | Pekiştirme |

Tekrar koşusu yeni regresyon testi değildir. Testin başarılı olması açık riskin kapatıldığını göstermez. Manuel E2E bildirimi otomatik tarayıcı doğrulaması değildir. Planlanan saatler gerçek çalışma süresine çevrilmez.
