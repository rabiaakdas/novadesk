# Domain özeti

| Kavram | Sorumluluk |
|---|---|
| Tenant | Firma kimliği, slug, aktiflik |
| TenantSettings | Destek e-postası ve karşılama mesajı |
| ApplicationUser | Identity hesabı, tek firmaya üyelik, aktiflik |
| AuthSession | Refresh hash, security stamp, iptal ve mutlak bitiş |
| TicketCategory | Firma kapsamlı kategori sözlüğü |
| Ticket | Başlık/açıklama, öncelik, durum, sahip ve atanan kişi |
| TicketComment | Talebe bağlı yorum ve yazarı |
| TicketHistory | Talebin değişiklik akışı ve işlemi yapan kullanıcı |

Kullanıcı tek firmaya üyedir ve tek ürün rolü taşır. Aynı e-posta farklı firmalarda kullanılabilir. Identity UserName sistemin ürettiği eşsiz teknik değerdir; kullanıcı firma kodu ve e-posta ile giriş yapar.

| İşlem | Customer | SupportAgent / Admin |
|---|---|---|
| Talep oluştur | Evet | Evet |
| Liste/detay | Kendi talepleri | Kendi firmasındaki tüm talepler |
| Düzenle | Kendi Open talebi | Closed dışındaki talepler |
| Yorum | Kendi Closed olmayan talebi | Closed olmayan firma talepleri |
| Atama | Hayır | Aktif firma Admin/SupportAgent kullanıcısına |
| Durum | Kendi Resolved talebini InProgress yapar | İzin verilen tüm geçişler |
| Kullanıcı/ayar yönetimi | Hayır | Yalnızca Admin |

İzin verilen geçişler Open→InProgress, InProgress→Resolved, Resolved→Closed ve Resolved→InProgress'tir. Çözmek için atama gerekir. Yeniden açmada ResolvedAt temizlenir. Closed terminal durumdur. Kapatmada önceki ResolvedAt korunur ve ClosedAt yazılır. Öncelikler Low, Normal, High, Urgent'tır.

Kullanıcı silmek yerine pasifleştirilir; geçmiş ilişkileri korunur. Açık/çözülmüş ama kapatılmamış atanmış kayıtları bulunan personel pasifleştirilemez veya Customer yapılamaz; önce atamaları devredilir. Son aktif admin kaldırılamaz. Talep, yorum ve geçmiş için silme endpoint'i yoktur. Önceki talep açıklamalarının tam içerik sürümleri tutulmaz; history düzenleme işlemini kaydeder.

## Etiketler (ND-007)

Tag ve TicketTag, Tickets modülünde ITenantEntity uygular. Tag: Id, TenantId, Name, NormalizedName, CreatedAt. TicketTag explicit Many-to-Many ilişkisidir: composite PK (TenantId, TicketId, TagId). Ticket ve Tag tarafındaki (TenantId, Id) alternate key'lerine bağlanan composite FK'ler Restrict Delete kullanır. İki entity için Global Query Filter ve mevcut SaveChangesAsync tenant yazma koruması geçerlidir.

Tag adında trim ve ToUpperInvariant normalizasyonu kullanılır; kültüre bağlı karşılaştırma yapılmaz. Ham ad 1–64 karakter olmalı, trim sonrası boş olmamalı ve kontrol karakteri içermemelidir. İç boşluklar korunur; Unicode birleşim/aksan eşitlemesi yapılmaz. (TenantId, NormalizedName) unique index aynı tenant içindeki duplicate isimleri yarış koşullarında da engeller. Farklı tenant'lar aynı adı kullanabilir.

TicketTag PK'si talep bazlı okumayı; (TenantId, TagId, TicketId) index'i etiket filtresini ve referans kontrolünü destekler. Aynı FK önekleri için ek, gereksiz index oluşturulmadı.

| Etiket işlemi | Customer | SupportAgent | Admin |
|---|---|---|---|
| Erişebildiği talebin etiketlerini okuma | Evet | Evet | Evet |
| Genel etiket listesini okuma | Hayır | Evet | Evet |
| Etiket oluşturma / ad değiştirme / silme | Hayır | Hayır | Evet |
| Talebin etiket kümesini değiştirme | Hayır | Evet | Evet |
| tagId ile filtreleme | Hayır | Evet | Evet |

Tüm izinler kendi tenant'ıyla sınırlıdır. Closed taleplerin etiketleri değiştirilemez. Talep başına en fazla 20 etiket atanır. Kullanımdaki etiket silinemez. Etiket adı değişikliği, ilişkilendirildiği taleplerin Version/UpdatedAt değerlerini değiştirmez; eski history snapshot'larını yeniden yazmaz. Tag yönetiminde ayrı Version alanı yoktur: aynı etikete eşzamanlı geçerli ad değişikliklerinde son başarılı yazım geçerlidir. Ticket etiket kümesinde ise mevcut optimistic concurrency uygulanır.

## ND-012 — TicketInternalNote

`TicketInternalNote : ITenantEntity`, normal TicketComment ve TicketHistory'den ayrı `InternalNotes` tablosunda saklanır. Id, TenantId, TicketId ve AuthorId GUID; Body zorunlu varchar(4000); CreatedAt UTC timestamp with time zone'dur. Tenant kapsamındaki Global Query Filter ve mevcut SaveChangesAsync tenant write protection uygulanır.

(TenantId, TicketId) → Tickets(TenantId, Id) ve (TenantId, AuthorId) → AspNetUsers(TenantId, Id) composite foreign key'leri farklı firmaların ilişkilendirilmesini veritabanında engeller. Her iki ilişki Restrict Delete kullanır. Listeleme için (TenantId, TicketId, CreatedAt), yazar FK için (TenantId, AuthorId) index'i vardır. Sıralamada Id ikincil anahtardır.

`20261208103802_TicketInternalNotes` migration'ı yalnızca yeni tablo ve ilişkilerini oluşturur; mevcut migration/veriler değiştirilmez. Notlar müşteri görünür domain güncellemelerine ve audit akışına dahil edilmez. Not oluşturma transaction'ı talep satırını FOR UPDATE ile kilitler; AsNoTracking ile kilit sonrası güncel durum okunur, ilk yetkilendirme sorgusunun tracked durumu tekrar kullanılmaz. Not commit'i Ticket Version/UpdatedAt alanlarına dokunmaz. Not yazarı pasif olsa da kayıt ve görünen adı korunur.

## ND-013 — TicketWatcher ve kullanıcıya özel veri

TicketWatcher explicit join entity'si Ticket ve ApplicationUser arasında Many-to-Many ilişki kurar. ITenantEntity uygular; ayrı Id alanı yoktur. TenantId, TicketId, UserId GUID; CreatedAt DateTimeOffset/UTC'dir. `Watchers` tablosunun Composite Primary Key'i (TenantId, TicketId, UserId) tek kullanıcı/talep ilişkisini veritabanında benzersiz tutar.

(TenantId, TicketId) → Tickets(TenantId, Id) ve (TenantId, UserId) → AspNetUsers(TenantId, Id) ilişkileri mevcut alternate key'leri kullanır. Composite Foreign Key'ler tenant tutarlılığını, Restrict Delete ilişkili kayıtların korunmasını sağlar. Ek (TenantId, UserId, TicketId) indeksi kullanıcı listesini ve user FK erişimini destekler. PK zaten ticket FK önekini kapsadığından tekrar ticket indeksi eklenmedi. CreatedAt ile sıralama gereksinimi olmadığı için ayrı tarih indeksi yoktur; mevcut talep UpdatedAt sıralaması korunur. Yük testiyle performans artışı ölçülmüş değildir.

Global Query Filter tenant kapsamını uygular. Kullanıcı sahipliği filtreye gömülmez; watch endpoint'leri ve watched EXISTS alt sorgusu doğrulanmış UserId ile açıkça sınırlandırılır. DB foreign key aynı tenant'taki kullanıcı ilişkisini doğrular; hangi oturumun kimin adına işlem yaptığı uygulama yetkilendirmesinin sorumluluğudur. PostgreSQL RLS eklenmedi.

Normal SaveChanges işlemlerinde mevcut tenant write guard devam eder. PUT raw SQL EF query filter ve SaveChanges guard'ını çalıştırmaz; bu nedenle mevcut kaynak yetkisi ve role policy sonrasında parametreli CurrentUser TenantId/UserId ile yazılır. ExecuteDeleteAsync query filter'ı korur fakat SaveChanges guard'ını atlar; DELETE'te tenant, ticket ve user ayrıca açıkça koşullanır. İstemci kimliği kabul edilmez. Idempotency beklenen tekrarın etkisiz olmasıdır; farklı komutların eşzamanlı sırasını sabitlemez.

Migration: `20261209103836_TicketWatchlist`. Yalnızca yeni tablo, PK, iki FK ve tek ek index oluşturur. Mevcut tablolar/migration'lar değiştirilmez. Takip kayıtları talep kapatılınca veya kullanıcı rolü değişince otomatik silinmez. Customer'a dönüşen kullanıcı bunlara erişemez; yeniden personel olursa kişisel kayıtları korunmuş olur. Kullanıcı veya talebin fiziksel silinmesi Restrict ilişkilerini dikkate almak zorundadır; yeni silme/temizleme akışı eklenmedi.
