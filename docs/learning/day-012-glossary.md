# İş günü 012 — Teknik kavramlar sözlüğü

Tarih: 16 Aralık 2026. [Günlük rapor](../workdays/day-012.md) ve bildirilen görev kapsamı temel alınmıştır; bu belgelemede kaynak kod yeniden incelenmedi.

**3 kategoride 21 kavram: 15 yeni odak, 6 pekiştirme.**

Önceki sözlüklerin terim satırlarıyla karşılaştırıldı; Gün 12 için Gün 11 de önceki kayıt sayılır. Yeni odak, dizide bu adla ilk ayrı açıklamadır; kişinin ilk öğrenme anı veya bağımsız yeterliliği değildir. Backlog kavramları uygulanmış özellik olarak sunulmaz.

## CI senkronizasyonu ve tanılama

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Event Loop | Olay döngüsü | JavaScript işlerini ve asenkron tamamlanmaları yürütür. | Senkron barrier HTTP isteğinin ilerlemesini engelliyordu. | Yeni odak |
| execFileSync | Senkron alt süreç çalıştırma | Alt süreç bitene kadar çağıran JavaScript thread’ini bekletir. | ND-025 polling döngüsündeki blokajın kaynağıydı. | Yeni odak |
| Asynchronous Polling | Asenkron durum yoklama | Durumu yeniden sorgularken event loop’a ilerleme olanağı verir. | Barrier execFile Promise’ini await ederek çalışır. | Yeni odak |
| Lock Barrier | Kilit eşzamanlama bariyeri | İşlem sırasını gerçek veritabanı beklemesine bağlar. | Rastgele sleep yerine UPDATE kilidi gözlendi. | Yeni odak |
| Lock Wait Chain | Kilit bekleme zinciri | Birbirini doğrudan veya dolaylı bekleten veritabanı işlemleridir. | Teste ait locker PID’sine bağlı zincir izlenir. | Yeni odak |
| Safe Diagnostics | Güvenli tanılama | Sorun çözmeye yeterli fakat hassas veri içermeyen çıktıdır. | Durum ve kilit bilgileri kaydedilir; token/cookie yazılmaz. | Yeni odak |
| Regression Test | Regresyon testi | Değişikliğin mevcut davranışı bozmadığını kontrol eder. | Dört auth concurrency sırası ve assertion’lar korundu. | Pekiştirme |

## Sekmeler arası haberleşme

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Cross-Tab Session Management | Sekmeler arası oturum yönetimi | Aynı uygulamanın ayrı sekmelerindeki yerel oturum durumlarını koordine eder. | EDU-006 ve ND-018 kapsamında değişiklik bildirimi eklendi. | Yeni odak |
| BroadcastChannel | Sekmeler arası mesaj kanalı | Uyumlu aynı origin bağlamları arasında mesaj iletir; kalıcı kayıt değildir. | Başarılı login/logout ve session değişiklikleri bildirilir. | Yeni odak |
| Shared Cookie Jar | Ortak cookie alanı | Tarayıcı bağlamlarının ortak cookie’leri kullanabilmesidir. | Ayrı JavaScript auth store’ları aynı cookie değişiminden etkilenebilir. | Yeni odak |
| Message Validation | Mesaj doğrulama | Gelen mesajın beklenen sürüm, alan ve değerleri taşıdığını denetler. | Bilinmeyen veya hatalı bildirim işlenmez. | Yeni odak |
| Message Deduplication | Mesaj tekrarını engelleme | Aynı bildirimin tekrar yan etki üretmesini önler. | Kaynak kimliği ve sıra numarası kullanılır. | Yeni odak |
| Broadcast Loop Prevention | Bildirim döngüsünü önleme | Alınan olayı tekrar yayınlayıp zincir oluşturmayı engeller. | Remote invalidation tekrar bildirim üretmez. | Yeni odak |
| Feature Detection | Özellik desteği kontrolü | Tarayıcının API desteğine göre davranış seçer. | BroadcastChannel yoksa mevcut yerel auth akışı korunur. | Yeni odak |

## Oturum izolasyonu ve kapsam sınırı

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Session Generation | Oturum nesli | Eski yerel işleri geçersiz kılan sayaçtır. | Remote bildirim generation değiştirir. | Pekiştirme |
| Session Scope | Oturum kapsamı | Bir işlemi başladığı kimlik/generation ile sınırlar. | Geç yanıt yeni auth state’i geri yükleyemez. | Pekiştirme |
| Cache Clear | Cache temizleme | Önceki session’a ait sorgu verilerini kaldırır. | Mevcut QueryClient aboneliği kullanılır. | Pekiştirme |
| Operation-based Cleanup | İşlem sahipli temizleme | Eski işlemin temizliğini yeni işlem durumundan ayırır. | Remote invalidation sonrası eski finally blocked durumunu açamaz. | Pekiştirme |
| Fail-Closed | Belirsizlikte erişimi kapatma | Cookie yazma sonucu belirsizken korumalı akışları kısıtlar. | Devam eden transition varsa güvenli çıkış yolu korunur. | Pekiştirme |
| Refresh Coordination | Yenileme koordinasyonu | Birden fazla sekmenin eşzamanlı token yenilemesini düzenler. | ND-018 bildiriminden ayrıdır; backlog’da, uygulanmadı. | Yeni odak |
| Persistent Session Recovery | Kalıcı oturum toparlanması | Yeniden yükleme sonrasında da devam eden recovery mekanizmasıdır. | Bu aşamada geliştirilmedi; açık bakım/geliştirme konusu. | Yeni odak |

[README](../../README.md) · [Önceki sözlük](day-011-glossary.md)
