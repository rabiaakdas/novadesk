# İş günü 011 — Teknik kavramlar sözlüğü

Tarih: 15 Aralık 2026. [Günlük rapor](../workdays/day-011.md) ve bildirilen görev kapsamı temel alınmıştır; bu belgelemede kaynak kod yeniden incelenmedi.

**3 kategoride 18 kavram: 6 yeni odak, 12 pekiştirme.**

Önceki sözlüklerin terim satırlarıyla karşılaştırıldı; Gün 12 için Gün 11 de önceki kayıt sayılır. Yeni odak, dizide bu adla ilk ayrı açıklamadır; kişinin ilk öğrenme anı veya bağımsız yeterliliği değildir. Backlog kavramları uygulanmış özellik olarak sunulmaz.

## Oturum ve credential güvenliği

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Session Revocation | Oturum iptali | Sunucu oturumunu geçersiz kılar; yalnızca ekrandan çıkmak değildir. | ND-017 aktif session kaydını iptal eder. | Pekiştirme |
| Refresh Token Rotation | Yenileme token döndürümü | Kullanılan refresh token yerine yenisini üretir; eski değer tekrar kullanılamaz. | Logout ile yazma sırası birlikte değerlendirildi. | Pekiştirme |
| Logout Credential | Çıkış doğrulama kanıtı | Session iptali için doğrulanabilir ve amaca özel kanıttır. | Rotation değişiminden bağımsız logout; authentication yetkisi değildir. | Yeni odak |
| Purpose Isolation | Amaç ayrımı | Bir amaç için üretilen kanıtın başka işlemde kullanılmasını engeller. | Logout credential API veya refresh yetkisi vermez. | Yeni odak |
| HttpOnly | JavaScript erişimine kapalı cookie | Tarayıcı cookie bilgisini script okumasından korur; cookie yarışını tek başına çözmez. | Frontend cookie içeriğini okumadan credentials include kullanır. | Pekiştirme |
| Set-Cookie | Cookie yazma yanıt başlığı | HTTP yanıtıyla tarayıcı cookie alanını değiştirir. | Geç yanıtın etkisi JavaScript scope kontrolünden ayrıdır. | Pekiştirme |

## Atomiklik ve eşzamanlılık

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Atomicity | Atomiklik | Bir veritabanı işleminin kısmi uygulanmasını önleyen bütünlük özelliğidir. | Session revocation yazması atomik ele alındı. | Pekiştirme |
| Idempotency | Tekrarlanabilir aynı etki | İsteğin tekrarı ek iş etkisi üretmez. | Tekrarlanan geçerli logout concurrency 409 üretmemelidir. | Pekiştirme |
| Optimistic Concurrency | İyimser eşzamanlılık | Beklenen sürümün hâlâ geçerli olduğunu yazma sırasında denetler. | Refresh/logout Version koşulları değerlendirildi. | Pekiştirme |
| Cookie Race Condition | Cookie yarış koşulu | Eşzamanlı HTTP yanıtlarının cookie alanını farklı sırada değiştirmesidir. | DB sırası ile tarayıcı yanıt sırası aynı kabul edilmedi. | Yeni odak |
| Atomic Conditional Update | Atomik koşullu güncelleme | Güncellemeyi uygunluk koşullarıyla tek veritabanı yazmasına bağlar. | Aktif session ve beklenen refresh durumuna bağlı güvenli yazma yaklaşımı. | Yeni odak |

## Frontend geçişi ve doğrulama

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Auth Transition | Kimlik doğrulama geçişi | Login/logout gibi oturum değiştiren işlemlerin sahiplik ve durum yönetimidir. | Merkezi koordinasyon yeni login/refresh ve korumalı istekleri denetler. | Yeni odak |
| Operation Identity | İşlem kimliği | Aynı bağlamdaki ayrı işlemlerin sahipliğini ayırır. | Eski logout cleanup yeni işlemi etkileyemez. | Pekiştirme |
| Session Generation | Oturum nesli | Oturum değişiminde yenilenen yerel geçerlilik sayacıdır. | Aynı kullanıcıyla yeniden giriş de eski işleri geçersiz kılar. | Pekiştirme |
| Session Scope | Oturum kapsamı | İşlemin başladığı kimlik ve generation bağlamıdır. | Geç callback etkileri başlangıç kapsamıyla kontrol edilir. | Pekiştirme |
| Fail-Closed | Belirsizlikte erişimi kapatma | Güvenlik sonucu doğrulanamıyorsa korumalı işlemlere devam etmez. | Belirsiz logout başarılı iptal gibi gösterilmez. | Pekiştirme |
| Deferred Promise | Kontrollü tamamlanan Promise | Testte yanıtın ne zaman tamamlanacağını belirlemeye yarar. | Geç refresh ve logout callback sıraları test edildi. | Pekiştirme |
| Legacy Compatibility | Eski oturumlarla uyumluluk | Yeni davranışın önceden oluşturulmuş kayıtlarla ilişkisini tanımlar. | Legacy session ve stale-cookie garantileri ayrı tutuldu. | Yeni odak |

[README](../../README.md) · [Önceki sözlük](day-010-glossary.md)
