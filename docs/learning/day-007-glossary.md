# İş günü 007 — Teknik kavramlar sözlüğü

Tarih: 9 Aralık 2026. [Günlük rapor](../workdays/day-007.md), ND-013 kaynak kodu ve test süreçleri temel alınmıştır.

**6 kategoride 46 kavram: 10 yeni odak, 36 pekiştirme.**

Önceki altı sözlükteki terimler karşılaştırıldı. Pekiştirme, daha önce ayrı satırda işlenen kavramdır; yeni odak bugünkü çalışmada ayrı ele alınan ayrıntıdır. Session/Refresh Race Condition önceki genel Race Condition konusunun özel uygulamalarıdır. Bu sınıflandırma kişinin kavramı ilk kez öğrendiğini veya bağımsız yeterlilik kazandığını kanıtlamaz. Pessimistic Update bir frontend yaklaşımıdır; önceki günlerin veritabanı Pessimistic Locking kavramıyla karıştırılmamalıdır.

[Birinci gün](day-001-glossary.md) · [İkinci gün](day-002-glossary.md) · [Üçüncü gün](day-003-glossary.md) · [Dördüncü gün](day-004-glossary.md) · [Beşinci gün](day-005-glossary.md) · [Altıncı gün](day-006-glossary.md)

## 1. Veri modeli ve ilişkiler

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Many-to-Many | Çoktan çoğa ilişki | İki tarafta da birden fazla kayıt ilişkilendirilebilir. | Bir kullanıcı birçok talebi, bir talep birçok kullanıcıyı ilişkilendirir. | Pekiştirme |
| Explicit Join Entity | Açık bağlantı entity’si | İlişki ayrı bir modelle temsil edilir. | TicketWatcher ek olarak CreatedAt saklar. | Pekiştirme |
| Composite Primary Key | Bileşik birincil anahtar | Birden fazla alan birlikte kaydı benzersiz tanımlar. | TenantId/TicketId/UserId; ayrı Id yoktur. | Pekiştirme |
| Composite Foreign Key | Bileşik dış anahtar | İlişkiyi birden fazla kolon üzerinden doğrular. | Ticket ve User bağlantılarında tenant eşitliği zorunludur. | Pekiştirme |
| Composite Index | Bileşik indeks | Birden fazla kolondaki aramayı destekler. | TenantId/UserId/TicketId kişisel takip sorgusunu destekler. | Pekiştirme |
| DeleteBehavior.Restrict | Silme kısıtı | Bağlantılı kayıt varken üst kaydın silinmesini engeller. | Watcher ilişkileri otomatik cascade silinmez. | Pekiştirme |
| Migration | Şema geçişi | Model değişikliğinin sürümlü veritabanı adımıdır. | TicketWatchlist yeni Watchers tablosunu ekledi. | Pekiştirme |

## 2. EF Core ve atomik işlemler

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Idempotency | Tekrarda aynı etki | Aynı işlem tekrarlandığında ilave iş etkisi oluşmaz. | Tekrarlı PUT ikinci kayıt oluşturmaz; DELETE yok kayıtta da 204. | Yeni odak |
| ON CONFLICT DO NOTHING | Çakışmada değişiklik yapmama | PostgreSQL benzersizlik çakışmasında insert’i etkisiz bırakır. | Belirtilen composite PK çakışması yutulur; CreatedAt değişmez. | Yeni odak |
| ExecuteDeleteAsync | Doğrudan asenkron silme | Entity yüklemeden sorguya uyan satırları siler. | Query filter korunur; SaveChanges guard atlandığı için açık kapsam kullanılır. | Yeni odak |
| Parameterized Query | Parametreli sorgu | Değerleri SQL komut metninden ayrı taşır. | ExecuteSqlInterpolatedAsync doğrulanmış tenant/user kimliklerini parametreler. | Pekiştirme |
| Atomicity | Bölünmezlik | Bir işlem kendi sınırında bütünüyle uygulanır veya uygulanmaz. | Her insert/delete statement atomiktir; iki bağımsız HTTP isteği tek transaction değildir. | Pekiştirme |
| Concurrency | Eşzamanlılık | Birden fazla işlemin aynı zaman aralığında yürütülmesidir. | Paralel PUT/DELETE gerçek PostgreSQL üzerinde sınandı. | Pekiştirme |
| EXISTS | Eşleşme varlık sorgusu | Alt sorguda en az bir eşleşme bulunmasını denetler. | watched filtresinin Any ifadesi EXISTS SQL’ine çevrilir. | Yeni odak |
| Global Query Filter | Genel sorgu filtresi | Entity okumalarına ortak kapsam uygular. | Watchers tenant filtresi; raw SQL bu EF filtresini kullanmaz. | Pekiştirme |
| Tenant Write Protection | Tenant yazma koruması | Yanlış firma adına EF yazmasını reddeder. | Normal SaveChanges korundu; raw SQL ve bulk delete için açık kapsam gereklidir. | Pekiştirme |

## 3. API ve güvenlik

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| API Contract | API sözleşmesi | İstek, yanıt ve hata davranışlarını tanımlar. | GET isWatching; body gerektirmeyen PUT/DELETE 204. | Pekiştirme |
| User-Specific Data Isolation | Kullanıcıya özel veri yalıtımı | Aynı firmadaki kişilerin özel kayıtlarını ayırır. | Admin bile başka personelin takip kaydını yönetemez. | Yeni odak |
| Tenant Isolation | Firma yalıtımı | Firmalar arası erişimi sınırlar. | İki yönde yabancı talep 404; composite FK yanlış ilişkiyi reddeder. | Pekiştirme |
| Resource-Based Authorization | Kaynak bazlı yetkilendirme | İşlemi belirli kayda erişim yetkisine bağlar. | Watch işlemlerinde mevcut Find/TicketAccess kullanılır. | Pekiştirme |
| RBAC | Rol bazlı erişim denetimi | Yetkiyi kullanıcı rolüne göre sınırlar. | Customer watch endpoint ve geçerli watched filtresinde 403 alır. | Pekiştirme |
| Security Stamp | Güvenlik damgası | Kimlik değişikliğinde eski oturumları geçersizleştirmeyi destekler. | Customer’a çevrilen personelin eski token’ı 401 aldı. | Pekiştirme |
| Backward Compatibility | Geriye dönük uyumluluk | Eski tüketicilerin davranışını korur. | watched yok/false ise liste ve response alanları korunur. | Pekiştirme |

## 4. React, TypeScript ve kullanıcı arayüzü

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Navigation Guard | Navigasyon koruması | Route’a erişimi istemci tarafında sınırlar. | StaffGuard ayrı eklenir; AdminGuard yönetim yetkileri değişmez. | Pekiştirme |
| Component | Bileşen | Arayüzün tekrar kullanılabilir parçasıdır. | TicketList takip modunda yeniden kullanılır; TicketWatchButton ayrıdır. | Pekiştirme |
| TypeScript | Tip denetimli JavaScript | Veri ve fonksiyon sözleşmelerini derleme aşamasında denetler. | WatchScope kullanıcı ve generation alanlarını tipler. | Pekiştirme |
| useRef | Kalıcı değişebilir referans | Render tetiklemeden değer tutar. | busy.current hızlı tekrar tıklamayı engeller. | Pekiştirme |
| useSyncExternalStore | Harici store aboneliği | React’i dış store değişiklikleriyle eşler. | Takip paneli ve liste auth değişikliklerine abonedir. | Pekiştirme |
| Pessimistic Update | Sunucu onayını bekleyen arayüz güncellemesi | Başarıyı önceden varsaymadan sunucu sonucunu esas alır. | Buton optimistic cache değişikliği yapmaz; mutation sonrası GET ile doğrular. DB pessimistic locking değildir. | Yeni odak |
| State Reconciliation | Durumu yeniden uzlaştırma | Yerel görünümü yetkili kaynakla yeniden eşler. | Belirsiz ağ hatasında da watch durumu sunucudan okunur. | Yeni odak |
| Pagination Reset | Sayfalama sıfırlama | Filtre değişince ilk sayfaya döner. | Mevcut filtre helper’ı korunur; daralan listede son geçerli sayfa hesaplanır. | Pekiştirme |

## 5. Cache ve oturum yarışları

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Query Key | Sorgu kimliği | Cache girdisinin kapsamını tanımlar. | watch anahtarı tenant/user/role/ticket içerir. | Pekiştirme |
| Cache Isolation | Önbellek yalıtımı | Farklı kullanıcı/kapsam verilerini ayırır. | Takip listesi normal liste ve başka kullanıcı listesinden ayrıdır. | Pekiştirme |
| Targeted Cache Invalidation | Hedefli önbellek geçersizleştirme | Yalnızca etkilenen sorgu ailesini yenilenmeye aday yapar. | İlgili watch durumu ve kişisel listeler; dashboard/history etkilenmez. | Pekiştirme |
| Session Generation | Oturum nesli | Eski asenkron işlemleri ayırmak için artan yerel sayaçtır. | Logout ve kimlik kapsamı değişiminde artar; aynı kullanıcı yeniden girse de eski işlem reddedilir. | Yeni odak |
| Session Race Condition | Oturum yarış durumu | Oturum değişimiyle geciken asenkron yanıtın çakışmasıdır. | Eski GET/callback yeni kapsamı etkilemez; genel auth concurrency incelemesi tamamlanmış değildir. | Yeni odak |
| Refresh Race Condition | Oturum yenileme yarış durumu | Geç dönen refresh’in daha yeni oturum üzerine yazabilmesidir. | startingSession referansı değişmişse refresh sonucu store’a yazılmaz. | Yeni odak |
| Mutation | Veri değiştirme işlemi | Sunucuda durum değiştiren istektir. | PUT/DELETE sunucuya ulaştıktan sonra logout onu otomatik geri almaz. | Pekiştirme |

## 6. Test, review ve teslim

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Regression Test | Gerileme testi | Yeni değişiklikle eski davranışların korunmasını sınar. | 16 backend + 120 API/PG + 36 frontend yeni kontrol. | Pekiştirme |
| Integration Test | Entegrasyon testi | Bileşenlerin gerçek bağlantılarla davranışını sınar. | 51 frontend proxy HTTP kontrolü backend ve PostgreSQL’e ulaştı. | Pekiştirme |
| Test Double | Test yerine geçen nesne | Bağımlılığın kontrollü test alternatifidir. | Node frontend testlerinde fetch stub; gerçek DOM çalıştırılmaz. | Pekiştirme |
| Manual Testing | Manuel test | Senaryoların insan tarafından uygulanmasıdır. | 14/14 kullanıcı bildirimi; otomatik tarayıcı kanıtı değil. | Pekiştirme |
| Code Review | Kod incelemesi | Değişikliği doğruluk ve bakım açısından değerlendirir. | Ortak unauthorized mesajı genel yetki ifadesine çevrildi. | Pekiştirme |
| Merge Commit | Birleştirme kaydı | Geliştirme hattını ortak geçmişe birleştirir. | PR #10, ceb898e ile main’e alındı. | Pekiştirme |
| CI | Sürekli entegrasyon | Kod değişikliği için otomatik doğrulama çalıştırır. | Main #26 Success; verify job ve artifact ayrıca doğrulandı. | Pekiştirme |
| Branch Cleanup | Dal temizliği | Tamamlanan işin gereksiz dal referanslarını kaldırır. | Local/remote feature branch yok; commit geçmişi main’de korunur. | Pekiştirme |
