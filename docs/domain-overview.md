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
