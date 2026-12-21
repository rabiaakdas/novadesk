# İş günü 015 — Teknik kavramlar sözlüğü

Tarih: 21 Aralık 2026. [Gün 15 raporu](../workdays/day-015.md), EDU-007 ve ND-019 kapsamı temel alınmıştır. Bu belgelemede kaynak kod yeniden incelenmedi.

**4 kategoride 25 kavram: 12 yeni odak, 13 pekiştirme.** Önceki sözlüklerin terim satırları karşılaştırıldı. Yeni odak bu dizide ayrı kavram olarak ilk açıklamayı ifade eder; kişinin ilk öğrenme anı veya bağımsız yeterliliği değildir.

Transient Error / Transient Failure, Runtime Type Guard / Type Guard, Regression Testing / Regression Test gibi eş anlamlı adlar tekrar sayılır. Retry Strategy önceki Query Retry Policy/Retry; Single Flight önceki Generation-scoped Single Flight; Session Scope Isolation önceki Session Scope/Session Isolation; Session Recovery önceki Persistent Session Recovery; Fail-Closed Recovery önceki Fail-Closed bilgisinin pekiştirilmesidir. Alt kavramların kapsam farkları tablolarda korunur.

**Exponential Backoff, Jitter ve Retry-After öğrenme kapsamında ele alındı; otomatik refresh retry uygulanmadı.** Bir hatanın geçici olması, rotation sonucunun bilindiği veya yeniden gönderimin güvenli olduğu anlamına gelmez.

## Hata sınıflandırması ve sonuç belirsizliği

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Transient Error | Geçici hata | Koşullar düzeldiğinde ortadan kalkabilecek hatadır; işlemi tekrar etmenin güvenli olduğunu tek başına göstermez. | Bağlantı hatası rotation sonrasında da oluşabilir. | Pekiştirme |
| Permanent Error | Kalıcı hata | Aynı koşullarda tekrar denemeyle düzelmesi beklenmeyen, müdahale gerektiren hatadır. | Credential/policy reddi otomatik retry ile çözülmez; her 401 server session iptali anlamına gelmez. | Yeni odak |
| Error Classification | Hata sınıflandırması | Hataları neden ve gerekli tepkiye göre ayırır. | 401, 403, 429, server, transport ve invalid response ayrı ele alınır. | Yeni odak |
| Ambiguous Outcome | Belirsiz işlem sonucu | İşlemin sunucuda tamamlanıp tamamlanmadığının istemciden bilinememesidir. | Rotation tamamlanıp yanıt kaybolursa blocked recovery gerekir. | Yeni odak |
| Credential Rejection | Kimlik kanıtının reddi | Sunucunun gönderilen yenileme bilgisini kabul etmemesidir. | Güncel scope 401 yanıtında yerel session sonlandırılır; sunucuda iptal iddia edilmez. | Yeni odak |
| Policy Rejection | Politika nedeniyle ret | İsteğin uygulanan erişim/kaynak politikası nedeniyle reddidir. | 403 refresh sonucu blocked durumuna alınır. | Yeni odak |
| Transport Error | İletişim hatası | İstek veya yanıtın ağ üzerinden tamamlanamamasıdır. | Network error, güvenli logout doğrulanana kadar recovery gerektirir. | Yeni odak |
| Invalid Response | Geçersiz yanıt | Yanıtın okunamaması veya beklenen sözleşmeyi sağlamamasıdır. | Bozuk JSON ve yanlış Session şeması yayımlanmaz. | Yeni odak |

## Retry kavramları — otomatik refresh retry uygulanmadı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Retry Strategy | Yeniden deneme stratejisi | Hangi hatada, hangi koşulla ve kaç kez tekrar yapılacağını belirler. | Mevcut normal query retry korunur; yeni auth/recovery hatalarının otomatik retry edilmesi engellenir. | Pekiştirme |
| Exponential Backoff | Üstel bekleme | Tekrarlanan denemeler arasındaki beklemeyi giderek artırır. | Eğitim kapsamında öğrenildi; refresh için uygulanmadı. | Yeni odak |
| Jitter | Beklemeye rastgele sapma | Çok sayıda istemcinin aynı anda tekrar denemesini azaltmak için bekleme aralıklarını dağıtır. | Eğitim kavramıdır; ND-019’a otomatik retry veya jitter eklenmedi. | Yeni odak |
| Retry-After | Yeniden deneme zamanı başlığı | Sunucunun sonraki deneme için bekleme önerisini bildirir. | 429 testinde ele alındı; bu başlık rotation tekrarını tek başına güvenli yapmaz ve otomatik refresh zamanlayıcısı kurulmadı. | Yeni odak |

## Recovery, oturum ve cache izolasyonu

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Session Recovery | Oturum toparlanması | Hata sonrası güvenli ve anlaşılır bir oturum akışına dönüşü düzenler. | Belirsiz session için mevcut güvenli logout yolu kullanılır; kalıcı recovery yoktur. | Pekiştirme |
| Fail-Closed | Belirsizlikte erişimi kapatma | Güvenlik sonucu doğrulanamadığında korumalı işleme devam etmez. | Eski token ile API işlemleri blocked durumunda durur. | Pekiştirme |
| Refresh Token Rotation | Yenileme token döndürümü | Geçerli refresh kullanımında token değiştirilir. | Kayıp yanıt nedeniyle eski token’ın tekrar kullanılabileceği varsayılmaz. | Pekiştirme |
| Single Flight | Tek ortak işlem | Aynı kapsamda eşzamanlı çağrıların bir devam eden işlemi paylaşmasıdır. | Mevcut generation kapsamlı refresh Promise korunur; cross-tab kilitleme değildir. | Pekiştirme |
| Session Scope Isolation | Oturum kapsamı izolasyonu | Eski kapsamda başlayan işlemin yeni session üzerinde yan etki üretmesini önler. | Eski refresh sonucu yeni session veya recovery state’ini değiştiremez. | Pekiştirme |
| Cache Invalidation | Cache geçersizleştirme | Cache bilgisinin güncel kabul edilmesini sonlandırır; veri temizleme ile aynı işlem olmak zorunda değildir. | Bu görevde session generation değişimi mevcut abonelik üzerinden cache temizliğini tetikler. | Pekiştirme |
| Fail-Closed Recovery | Kapalı durumdan güvenli toparlanma | Erişim engelini yalnızca doğrulanmış güvenli koşul sağlanınca kaldırır. | Belirsiz oturumda 204 logout sonrası login açılır; logout 401/403 engeli kaldırmaz. | Pekiştirme |

## Runtime sözleşmesi ve regresyon

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Runtime Validation | Çalışma zamanı doğrulaması | Dışarıdan gelen veriyi program çalışırken denetler. | Refresh token alanı, tarih, kullanıcı alanları ve rol kontrol edilir; katı takvim doğrulaması açık kalır. | Pekiştirme |
| Runtime Type Guard | Çalışma zamanı tip koruyucusu | Koşulları doğrulayarak bilinmeyen verinin tipini güvenli şekilde daraltır. | isSession, unknown yanıtın Session olarak kullanılabilmesini denetler. | Pekiştirme |
| Type Assertion | Tip varsayımı | Derleyiciye veri tipi hakkında bildirim yapar; runtime kontrolü gerçekleştirmez. | Yanıtı yalnızca Session olarak işaretlemek yeterli sayılmadı; gerçek alan kontrolleri eklendi. | Yeni odak |
| Error Inheritance | Hata kalıtımı | Hata türleri arasında ortak davranış ve sınıflandırma ilişkisi kurar. | RefreshError, mevcut SessionScopeError korumasıyla retry ve callback güvenliğine katılır. | Yeni odak |
| Regression Testing | Regresyon testi uygulaması | Değişikliklerin önceki davranışları bozmadığını sınar. | 190 mevcut ilgili test korunup 52 yeni testle 242 hedefli kontrol tamamlandı. | Pekiştirme |
| Test Fixture | Test başlangıç verisi | Testin ihtiyaç duyduğu kontrollü veri ve başlangıç koşullarını sağlar. | Geçerli refresh yanıtı fixture’larındaki boş tarihler sözleşmeye uygun tarihle değiştirildi. | Pekiştirme |

[README](../../README.md) · [Önceki sözlük](day-014-glossary.md)
