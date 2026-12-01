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
