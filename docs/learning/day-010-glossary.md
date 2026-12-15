# İş günü 010 — Teknik kavramlar sözlüğü

Tarih: 14 Aralık 2026. [Gün 10 raporu](../workdays/day-010.md), ND-016 kaynakları ve ND-021 güvenlik incelemesi temel alınmıştır.

**6 kategoride 48 kavram: 16 yeni odak, 32 pekiştirme.**

Önceki dokuz sözlüğün terim satırları karşılaştırıldı. Yeni odak bu dizide ilk kez ayrı terim olarak ele alınmayı ifade eder; kişinin ilk öğrenme anını veya bağımsız yeterliliğini ölçmez. Mutation lifecycle, closure ve yan etki daha önce pratikte kullanılmış olsa da burada ayrı adlarla açıklanır. Yeni özellik ya da yapılmamış test varmış gibi sunulmaz.

[Önceki sözlük](day-009-glossary.md) · [Gün 8 oturum ve güvenlik kavramları](day-008-glossary.md) · [Gün 7](day-007-glossary.md) · [Gün 6](day-006-glossary.md) · [README](../../README.md)

## 1. SDK/runtime güvenliği ve bakım

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| SDK | Yazılım geliştirme kiti | Derleme, restore ve geliştirme araçlarını birlikte sunar. Runtime ile aynı sürüm numaralandırmasına sahip değildir. | Yerel 10.0.401 SDK bakım gerektirir. | Pekiştirme |
| Runtime | Çalışma zamanı | Derlenmiş uygulamayı çalıştıran altyapıdır; SDK güncellemesiyle uygulamanın tüm dağıtımları otomatik güncellenmiş olmaz. | Yerelde 10.0.12, backend container içinde 10.0.16 doğrulandı. | Pekiştirme |
| SDK Feature Band | SDK özellik bandı | SDK sürümünün 1xx, 3xx veya 4xx gibi bakım hattıdır. Güvenlik düzeltmesi her hat için ayrı sürüm gerektirebilir. | 10.0.301 ve 10.0.401 için yamalı 10.0.405 önerildi. | Yeni odak |
| Roll Forward | İleri sürüme çözümleme | İstenen sürümün yerine politika kapsamında kurulu daha yeni sürümün seçilmesidir; kurulum veya yama indirme değildir. | global.json latestFeature kullanır. | Yeni odak |
| Shared Framework | Paylaşılan framework | Makinede ortak kurulu runtime/framework bileşenleridir. Uygulama paketi envanterinden ayrıca kontrol edilir. | Microsoft.NETCore.App ve Microsoft.AspNetCore.App ayrı listelendi. | Yeni odak |
| CVE | Ortak güvenlik açığı kimliği | Yayımlanmış güvenlik açığını tanımlar. Kimliğin varlığı belirli uygulamada exploit gerçekleştiğini kanıtlamaz. | CVE-2026-136567 SDK, CVE-2026-133293 Windows runtime kapsamıyla değerlendirildi. | Pekiştirme |
| Security Advisory | Güvenlik bildirimi | Etkilenen sürüm, koşul ve düzeltme bilgisini sunar. Platform ayrımı önemlidir. | Microsoft dotnet/announcements kayıtları kullanıldı. | Pekiştirme |
| End of Support | Destek sonu | Bir sürümün olağan destek/güvenlik bakım döneminin bitişidir. | Kurulu .NET 8/9 için destek durumu ayrı kaydedildi; kaldırma yapılmadı. | Yeni odak |
| Patch Version | Yama sürümü | Aynı sürüm ailesi içindeki düzeltme seviyesidir; güvenlik bakımı yeni özellik geliştirmesinden ayrılabilir. | 10.0.16 runtime hedefi resmî sürüm kaydından doğrulandı. | Pekiştirme |
| NuGet Audit | Paket güvenlik taraması | NuGet bağımlılıklarını bilinen bildirimlerle karşılaştırır; kurulu SDK/runtime envanterinin yerine geçmez. | Önceki temiz paket taraması ND-021 bakımını kapatmadı; bugün tekrar koşulmadı. | Pekiştirme |

## 2. Mutation lifecycle ve başlangıç bağlamı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Mutation | Veri değiştirme işlemi | Server state değiştiren işlemin gönderim, sonuç ve UI etkilerini yönetir. | Dokuz üretim mutation ortak hook kullanır. | Pekiştirme |
| Mutation Lifecycle | Mutation yaşam döngüsü | Başlatma, mutationFn, başarı/hata ve sonuçlandırma aşamalarının bütünüdür. Her aşamada oturum değişebilir. | sessionMutationOptions lifecycle callback koruması sağlar. | Yeni odak |
| Submission-time Scope Capture | Gönderim anında kapsam yakalama | Kapsamı gecikebilen mutationFn içinde değil kullanıcının mutate çağrısı sırasında sabitler. | captureMutation başlangıç auth.scope değerini tutar. | Yeni odak |
| Operation Identity | İşlem kimliği | Aynı component veya oturumdaki işlemleri birbirinden ayıran kimliktir. Oturum kimliğinden farklıdır. | Her gönderimde Symbol oluşturulur. | Yeni odak |
| Operation-based Cleanup | İşlem sahipli temizleme | Temizlik yalnızca temizlenecek yerel durumun sahibi olan işleme izin verir. | Eski completion yeni active işlem busy kilidini açamaz. | Yeni odak |
| Mutation Callback | Mutation geri çağrısı | Sonuca bağlı çalışan fonksiyondur; cache clear callback yürütmesini tek başına durdurmaz. | onSuccess/onError/onSettled scope kontrolünden geçer. | Pekiştirme |
| Closure | Sözcüksel bağlam | Fonksiyonun oluşturulduğu kapsamda eriştiği değişkenleri taşımasıdır. Değişebilir nesneler için otomatik derin kopya sağlamaz. | Başlangıç render callbackleri ticket id ve navigation bağlamını korur. | Yeni odak |
| structuredClone | Yapısal kopyalama | Desteklenen veri türlerinin derin kopyasını üretir. Her JavaScript değeri kopyalanabilir değildir. | Mevcut JSON benzeri mutation değişkenleri başlangıçta kopyalanır. | Yeni odak |

## 3. Oturum ve cache izolasyonu

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Session Scope | Oturum kapsamı | İşlemin ait olduğu generation ve kimlik sınırıdır. | Mevcut auth.scope/isCurrent yeniden kullanılır. | Pekiştirme |
| Session Generation | Oturum kuşağı | Aynı kullanıcı yeniden giriş yapsa bile eski oturumu ayıran değerdir. | Normal token refresh generation değiştirmez. | Pekiştirme |
| SessionScopeError | Oturum kapsamı hatası | Eski bağlamla devam edilemeyeceğini işaretleyen ayırt edilebilir hata türüdür. | Normal iş hatası ve tags invalidation nedeni olarak ele alınmaz. | Pekiştirme |
| Session Isolation | Oturum izolasyonu | Önceki oturumun veri veya etkilerinin sonraki oturuma taşınmasını engelleme yaklaşımıdır. | Yeni login sonrası eski mutation UI durumu maskelenir. | Pekiştirme |
| Cache Isolation | Önbellek izolasyonu | Kullanıcı/tenant verileri ve bunları etkileyen işlemlerin kapsamını ayırır. | Eski callback yeni tags cache kaydını invalidate edemez. | Pekiştirme |
| Targeted Cache Invalidation | Hedefli önbellek geçersizleştirme | Yalnızca işlemle ilgili sorgu kümelerini yenilemeye yönlendirir. | Not ve watch listelerinin mevcut hedefli invalidation davranışı korunur. | Pekiştirme |
| Cache Clear | Önbelleği temizleme | Query/mutation cache kayıtlarını kaldırır; devam eden sunucu işlemini veya tüm callbackleri iptal etmez. | QueryClient.clear sonrası eski callback test edilir. | Pekiştirme |
| Fail-Closed | Belirsizlikte reddetme | Güvenli devam koşulu sağlanmıyorsa işlemi durdurur. | Eski scope mutationFn başlamadan reddedilir; cookie protokolü bu görevde yeniden tasarlanmadı. | Pekiştirme |

## 4. React ve TypeScript

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Hook | React işlevi | Bileşen mantığını React state ve lifecycle ile birleştiren yapıdır. | useSessionMutation dokuz yerde tekrar kullanılır. | Pekiştirme |
| Generics | Genel tip parametreleri | Bir yapının farklı veri tiplerinde sözleşmeyi koruyarak kullanılmasını sağlar. | T sonuç, V mutation değişkenleri için kullanılır. | Yeni odak |
| useRef | Renderlar arası değişebilir referans | Değerini korur; güncellenmesi tek başına render tetiklemez. | Aktif operation identity hook içinde ref ile tutulur. | Pekiştirme |
| useSyncExternalStore | Harici store aboneliği | React dışındaki durum kaynağının değişikliklerini bileşene taşır. | Mevcut auth generation aboneliği kullanılır. | Pekiştirme |
| React Key | React kimlik anahtarı | Bileşen örneklerinin eşleştirilmesini belirler; değişimi yerel statein yeniden kurulmasına yol açabilir. | Layout key generation değeridir. | Pekiştirme |
| Generation-based Remount | Kuşak değişiminde yeniden oluşturma | Oturum kuşağı değişince bileşen ağacını yeni örneklerle kurarak eski yerel durumu ayırır. | Authenticated Layout remount; token refresh sırasında remount yok. | Yeni odak |
| State Masking | Durum maskeleme | Geçersiz bağlama ait durumun kullanıcıya sunulmasını engeller; depolanan sonucu geri alma işlemi değildir. | Eski error, isSuccess ve isPending yeni oturumda görünmez. | Yeni odak |

## 5. Asenkron programlama ve concurrency

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Async / Await | Asenkron akış ve bekleme | Bekleme sırasında diğer işler yürüyebilir; devam edildiğinde oturum değişmiş olabilir. | Yeni await sonrası etki varsa context.check/effect gerekir. | Pekiştirme |
| Deferred Promise | Kontrollü tamamlanan Promise | Sonuç zamanını testin belirlediği Promise düzenidir. | Callback beklerken login değişimi kontrollü üretilir. | Pekiştirme |
| Side Effect | Yan etki | Fonksiyon sonucunun dışındaki görünür durum değişikliğidir. | Navigation, form temizliği, mesaj ve invalidation ayrı sayaçlarla test edilir. | Yeni odak |
| Race Condition | Yarış koşulu | Sonucun işlemlerin gerçekleşme sırasına bağlı olmasıdır. | Eski cleanup ve yeni gönderim sırası operation identity ile ayrılır. | Pekiştirme |
| Retry | Yeniden deneme | Başarısız işlemin yeniden yürütülmesidir; yanlış scope ile yapılması güvenlik sorunu oluşturabilir. | Mutation retry kapalı; API aynı scope içinde normal refresh retry yapabilir. | Pekiştirme |
| Rollback | Geri alma | Başarısız işleme ait değişiklikleri geri çevirme mekanizmasıdır. İstemci callback reddiyle aynı şey değildir. | Sunucuya ulaşmış mutation scope değişince otomatik geri alınmaz. | Pekiştirme |

## 6. Test, kalite ve teslim

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| MutationObserver | Mutation gözlemcisi | TanStack Query mutation durumuna abone olan nesnedir; ayrılması seçenek callbacklerinin bitmesini garanti etmez. | Testler gerçek MutationObserver kullanır. | Yeni odak |
| Test Double | Kontrollü bağımlılık alternatifi | Dış bağımlılığı gözlenebilir veya zamanlanabilir biçimde temsil eder. | Fetch ve React hooks kontrollü; gerçek tarayıcı değildir. | Pekiştirme |
| Transpilation | Kaynak dönüştürme | TypeScript/TSX kaynağını yürütülebilir JavaScript biçimine dönüştürür. | Üretim component mutation seçenekleri testte transpile edilip yüklenir. | Yeni odak |
| Regression Test | Gerileme testi | Yeni değişikliklerin eski davranışı bozmadığını sınar. | 370 mevcut frontend testi korunup 32 test eklendi. | Pekiştirme |
| Assertion | Doğrulama koşulu | Beklenen sonucu açık bir koşulla karşılaştırır. | Fetch sayısı, header, body ve yan etki sayaçları kontrol edilir. | Pekiştirme |
| Manual Testing | Manuel test | İnsan tarafından uygulanan kabul kontrolüdür; otomatik DOM kanıtından ayrıdır. | Kullanıcı 10/10 kabul bildirdi. | Pekiştirme |
| Code Review | Kod incelemesi | Kodun davranışını, kapsamını ve bakım etkisini gözden geçirir. | Callback ile cleanup ayrımı ve korumasız mutation yolunun dışarı açılmaması incelendi. | Pekiştirme |
| CI | Sürekli entegrasyon | Commit/PR değişikliklerini otomatik doğrulama akışına alır. | CI #32/33/34 başarıları API üzerinden doğrulandı; testler burada tekrar koşulmadı. | Pekiştirme |
| Evidence-based Reporting | Kanıta dayalı raporlama | İddia, kaynak ve belirsizlik arasındaki ayrımı görünür tutar. | Yerel test sayısı, CI sonucu ve manuel bildirim ayrı kaydedildi. | Pekiştirme |

Scope, işlemin hangi oturuma ait olduğunu; operation identity aynı oturumdaki hangi işleme ait olduğunu belirler. Cache temizliği callback iptali değildir. Callback reddi sunucu transaction rollback işlemi değildir. Normal token refresh ile logout/login aynı generation davranışına sahip değildir.

Güvenlik kaynakları ve sürüm bazlı kapsam [günlük raporda](../workdays/day-010.md#nd-021--güvenlik-değerlendirmesi) yer alır. Bu sözlük yeni SDK kurulumu, yeni tarayıcı testi veya ND-017/018/019 çözümü kaydı değildir.
