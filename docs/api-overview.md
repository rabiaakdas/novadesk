# API özeti

Development OpenAPI: `GET /openapi/v1.json`. API tabanı `/api`; JSON alanları camelCase, enum değerleri Open/InProgress/Resolved/Closed ve Low/Normal/High/Urgent biçimindedir. Korunan endpoint'ler `Authorization: Bearer <accessToken>` ister. Frontend proxy'si aynı origin'de çalışır.

| Method / path | Amaç / yetki |
|---|---|
| POST /auth/login | `{tenant,email,password}` ile giriş |
| POST /auth/refresh | HttpOnly cookie ile token yenileme |
| POST /auth/logout | Session iptali ve cookie silme |
| GET /auth/me | Oturum kullanıcısı |
| POST /auth/password | `{currentPassword,newPassword}` |
| GET /tenant | Firma adı ve ayarları |
| PUT /tenant | `{name,supportEmail,welcomeMessage}`, Admin |
| GET /users | Firma kullanıcıları, Admin |
| POST /users | `{displayName,email,password,role}`, Admin |
| PUT /users/{id} | `{displayName,role,isActive}`, Admin |
| GET /categories | Firma kategorileri |
| GET /agents | Aktif, atanabilir firma personeli |
| GET /dashboard | Role/sahipliğe göre sayımlar |
| GET /tickets | `search,status,priority,categoryId,mine,assignment,assignedToUserId,page,pageSize` |
| POST /tickets | `{title,description,categoryId,priority}` |
| GET /tickets/{id} | `{ticket,comments,history,creator}` |
| PUT /tickets/{id} | Oluşturma alanları + `version` |
| POST /tickets/{id}/assignment | `{userId,version}`, Staff; null atamayı kaldırır |
| POST /tickets/{id}/status | `{status,version}`; backend geçiş doğrular |
| POST /tickets/{id}/comments | `{body}` |
| GET /health/live, /health/ready | API tabanı dışında sağlık kontrolleri |

Liste sonucu `{items,total,page,pageSize}`; varsayılan page=1/pageSize=20, maksimum pageSize=100. Sıralama UpdatedAt descending, Id ascending'dir. Başlık araması büyük/küçük harfe duyarsız contains aramasıdır.

Başlık 5–200, açıklama 10–10000, yorum 1–4000 karakterdir. Customer kaynağa sahip olsa da durum/atama kurallarına tabidir. Güncel version detay veya mutation sonucundan alınır. Concurrent değişiklikte 409 sonrası detay tekrar yüklenmelidir.

400 validation/domain kuralı, 401 eksik/geçersiz oturum, 403 rol yetkisi, 404 kaynak bulunamadı/erişilemez, 409 eşzamanlı güncelleme/duplicate kullanıcı, 429 auth rate limit, 500 beklenmeyen hata anlamına gelir. Uygulama exception'ları `{status,title,traceId}` içeren ProblemDetails döndürür; authentication/rate-limit ve framework binding yanıtları boş body döndürebilir. İstemci bu durumu da işler.

## Atama filtreleri

Yalnızca Admin ve SupportAgent aşağıdaki filtrelerden birini kullanabilir:

- `GET /api/tickets?assignment=unassigned`: atanmamış talepler.
- `GET /api/tickets?assignment=assignedToMe`: oturumdaki personele atanan talepler.
- `GET /api/tickets?assignedToUserId={GUID}`: belirtilen personele atanan talepler.
- Birlikte kullanım örneği: `GET /api/tickets?assignment=assignedToMe&status=Open&priority=High&search=erişim&page=1&pageSize=10`.

Atama filtreleri arama, durum, öncelik, kategori ve sayfalama ile kesişim olarak uygulanır. `mine=true` hâlâ oturum kullanıcısının **oluşturduğu** talepleri seçer; atanan kişiyi ifade etmez. Customer filtresiz isteklerde yalnızca kendi taleplerini görür.

`assignment` değerleri büyük/küçük harfe duyarlıdır. Boş/bilinmeyen değer, boş/geçersiz GUID (Guid.Empty dahil), tekrarlanan atama parametresi veya iki atama parametresinin birlikte gönderilmesi 400 döndürür. Parametre doğrulaması rol kontrolünden önce yapılır; Customer geçerli atama filtresi gönderirse 403 alır. Başka tenant'a ait veya bulunmayan geçerli personel GUID'si yetkili personel için 200 ve boş liste (total=0) döndürür. Personel varlığı ayrıca sorgulanmaz. Tenant kapsamı korunur; total ve sayfalama tüm filtreler uygulandıktan sonra hesaplanır.

## Ayrıntılı talep geçmişi (ND-006)

`GET /api/tickets/{id}` response'undaki `history` elemanlarına nullable `field`, `oldValue` ve `newValue` eklendi. Mevcut `id, action, detail, createdAt, actor` alanları korunur. TenantId ve ActorId mevcut modelde sunucu tarafından doğrulanmış kullanıcı bağlamından alınır; yeni request DTO alanları değildir ve detay response'una ayrıca eklenmemiştir.

| Action | Field | OldValue / NewValue | Detail |
|---|---|---|---|
| Edited | Title | Normalize edilmiş eski/yeni başlık | Talep başlığı güncellendi. |
| Edited | Priority | İngilizce enum isimleri | Talep önceliği güncellendi. |
| Edited | Category | Tenant kapsamından okunan eski/yeni kategori adı | Talep kategorisi güncellendi. |
| Edited | Description | İkisi de null; açıklama içeriği kopyalanmaz | Talep açıklaması güncellendi. |
| StatusChanged | Status | Open/InProgress/Resolved/Closed | Eski biçim korunur: Open → InProgress |
| Assigned | Assignment | Eski/yeni görünen personel adı; atanmamış null | Önceki biçim korunur: yeni personel adı veya Atama kaldırıldı |
| Created / Commented | null | İkisi de null | Mevcut metinler aynen korunur |

Action ve Field değerleri büyük/küçük harfe duyarlı, kararlı İngilizce makine değerleridir. Yeni bir Edited kaydı her değişen alan için ayrı yazılır; ek bir genel Edited kaydı yazılmaz. Kategori/personel kimliği değişirse görünen adlar aynı olsa da alan değişmiş sayılır. Adlar işlem anındaki snapshot'tır; sonra yapılan ad değişiklikleri geçmişi yeniden yazmaz. Eski personel adı tenant kapsamlı Users sorgusundan IsActive şartı olmadan çözülür; yeni personel ise mevcut aktiflik/rol doğrulamasına tabidir.

Eski veri migration ile doldurulmaz. Aşağıdaki örnekler aynı history elemanının önceki ve yeni response biçimini gösterir (temsili kimlik ve tarih):

Önce:

```json
{"id":"00000000-0000-0000-0000-000000000001","action":"StatusChanged","detail":"Open → InProgress","createdAt":"2026-12-01T12:00:00Z","actor":"Demo Personel"}
```

Aynı eski kayıt migration sonrası:

```json
{"id":"00000000-0000-0000-0000-000000000001","action":"StatusChanged","detail":"Open → InProgress","field":null,"oldValue":null,"newValue":null,"createdAt":"2026-12-01T12:00:00Z","actor":"Demo Personel"}
```

Yeni durum değişikliği kaydı:

```json
{"id":"00000000-0000-0000-0000-000000000002","action":"StatusChanged","detail":"Open → InProgress","field":"Status","oldValue":"Open","newValue":"InProgress","createdAt":"2026-12-03T12:00:00Z","actor":"Demo Personel"}
```

Başlık/açıklama karşılaştırması her iki değerde Trim kullanır; iç boşluklar ve harf büyüklüğü korunur. Ham DTO sınırlarının yanında normalize edilmiş başlık/açıklama da mevcut minimum uzunluk kurallarını sağlamalıdır. Önceden dış boşluklarla minimumu geçen kısa değerler artık 400 alır; bu normalizasyon doğrulaması bilinçli olarak sıkılaştırılmıştır.

Geçerli fakat değişiklik içermeyen PUT veya assignment isteği 200 ile mevcut talebi döndürür: Version, UpdatedAt ve history değişmez. Yetki, kapalı talep kuralı, kategori/yeni personel uygunluğu ve stale Version kontrolleri no-op öncesinde yine yapılır. No-op bir yazma veya satır kilidi değildir; kontrol, okunan sürüme karşı yapılır. Gerçek değişikliklerde EF concurrency token yazma anındaki yarışları da 409 ile reddeder.

**Mevcut iş kuralı korunmuştur:** aynı Status'a yeniden geçiş geçerli değildir ve 400 alır; genel no-op davranışı status endpoint'inin geçiş kurallarını atlatmaz. Açık talebi olan personel normal kullanıcı yönetimi API'siyle pasifleştirilemez; pasif eski personel çözümlemesi tarihsel/haricî veri durumlarına dayanıklılık içindir, bu kuralı değiştirmez.

Ticket değişikliği ve history kayıtları tek SaveChangesAsync çağrısında EF Core'un transaction'ıyla kaydedilir. Başarısız isteklerde kısmi history kalmaz. History düzenleme/silme endpoint'i eklenmedi; açıklama metni, auth token veya parola audit alanlarına taşınmaz. Başlık gibi izin verilen metinlere kullanıcı tarafından hassas bilgi yazılmamalıdır.

Migration: `20261203101027_DetailedTicketHistory`. History tablosuna nullable varchar(32) Field ve nullable varchar(200) OldValue/NewValue ekler; 200 başlık sınırını, 120 personel adı ve 100 kategori adı sınırını karşılar. Mevcut tenant filtresi, composite foreign key'ler ve index'ler korunur. Up yalnızca kolon ekler; Down bu üç kolonu ve sonradan oluşan ayrıntılı değerleri kaldıracağından veri korunması gereken ortamda gelişigüzel uygulanmamalıdır.
