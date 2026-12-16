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

## Ticket Tagging (ND-007)

| Endpoint | Yetki | Başarı |
|---|---|---|
| GET /api/tags | Admin, SupportAgent | 200: [{id,name}] |
| POST /api/tags | Admin | 201: {id,name} |
| PUT /api/tags/{id} | Admin | 200: {id,name} |
| DELETE /api/tags/{id} | Admin | 204 |
| PUT /api/tickets/{id}/tags | Admin, SupportAgent + TicketAccess | 200: mevcut ticket modeli (güncel version dahil) |

Etiket oluşturma/düzenleme request'i:

```json
{"name":"  Ödeme  "}
```

Ad trim edilir, Name görünüm için korunur ve NormalizedName ToUpperInvariant ile üretilir. Ham ad en fazla 64 karakter, trim sonrası boş olmayan ve kontrol karakteri içermeyen bir metin olmalıdır. Aynı tenant'taki normalize ad benzersizdir. NormalizedName, TenantId, ActorId veya CreatedAt istemciden alınmaz. Yönetim response'u yalnızca id ve name içerir.

Talep etiket kümesini değiştirme:

```json
{"tagIds":["00000000-0000-0000-0000-000000000001"],"version":"00000000-0000-0000-0000-000000000002"}
```

Kimlikler örnektir; gerçek etiket ve ticket version kullanılmalıdır. tagIds zorunludur; null/eksik liste reddedilir. Boş dizi tüm etiketleri kaldırır. En fazla 20 benzersiz, Guid.Empty olmayan GUID kabul edilir. Bozuk GUID veya duplicate ID 400'dür. Endpoint gövde sınırı 8192 bayttır; aşım 413'tür. Content-Length kontrolüne ek olarak Kestrel request body sınırı uygulanır. version eksikse Guid.Empty olur ve güncel sürümle eşleşmediği için 409 alınır; yanlış JSON GUID biçimi 400'dür.

Geçerli no-op isteği version/updatedAt/history değiştirmez; yetki, kapalı talep, version ve etiket uygunluğu yine kontrol edilir. Yalnızca set difference ile eklenen/kaldırılan ilişkiler yazılır. Ticket version değişimi, ilişkiler ve history tek SaveChangesAsync transaction'ındadır.

Her ekleme TagAdded / Field=Tag / OldValue=null / NewValue=etiket adı; her kaldırma TagRemoved / Field=Tag / OldValue=etiket adı / NewValue=null üretir. Detail sırasıyla “Etiket eklendi: {ad}” ve “Etiket kaldırıldı: {ad}” biçimindedir. Adlar işlem sırasında okunan değerlerin snapshot'ıdır. Mevcut frontend bilinmeyen action/field için Detail fallback kullanabilir.

Listeye additive alan: her items elemanında tags: [{id,name}]. Detaya additive alan: response'un kökünde tags: [{id,name}], ticket/comments/history/creator aynen korunur. Boş ilişkide [] döner. NormalizedName, ardından Id ile sıralanır. Liste projection'ı ilişkileri SQL sorgusunda getirir; her talep için ayrı sorgu çalıştırılmaz.

```json
{"ticket":{"id":"00000000-0000-0000-0000-000000000003"},"comments":[],"history":[],"creator":"Demo Kullanıcı","tags":[{"id":"00000000-0000-0000-0000-000000000001","name":"Ödeme"}]}
```

Örnek yalnızca tags konumunu göstermek için ticket alanlarını kısaltır.

Filtre: GET /api/tickets?tagId={GUID}. Admin/SupportAgent içindir; geçerli filtreyle Customer 403 alır. Boş, tekrarlanan, bozuk veya Guid.Empty parametre 400'dür. Var olmayan veya yabancı tenant GUID'si 200 ve boş liste/total=0 döndürür. Filtre CountAsync/pagination öncesinde uygulanır; search, status, priority, categoryId, mine, assignment ve assignedToUserId ile kesişir. Parametre yoksa önceki davranış korunur.

Hatalar: 400 geçersiz ad/küme, bulunmayan veya yabancı etiket seçimi, Closed kuralı; 401 oturumsuz; 403 rol; 404 bulunmayan/yabancı yönetim etiketi veya erişilemeyen ticket; 409 duplicate normalize ad, kullanımdaki etiketi silme, stale version veya eşzamanlı değişiklik; 413 gövde boyutu. Geçersiz filtre doğrulaması rol kontrolünden önce yapılır. ProblemDetails standardı korunur. Yalnızca UX_Tags_Tenant_Name, PK_TicketTags ve FK_TicketTags_Tag için ilgili PostgreSQL hata kodları 409'a çevrilir; ilgisiz DB hataları 500 olarak loglanır.

Migration: 20261203110039_TicketTagging. Up yalnızca iki tablo, anahtarlar ve index'leri ekler; mevcut kayıtları değiştirmez. Down etiket tablolarını siler ve sonradan oluşan etiket verisini kaybettirir; teslim doğrulamasında Down uygulanmadı.

## ND-009 — Sayfalı işlem geçmişi

`GET /api/tickets/{id}/history` mevcut detay endpoint'inden bağımsızdır. Detayın `history` alanı ve sıralaması değiştirilmedi. Yeni endpoint eski geçmiş alanlarına ek olarak `actorId` döndürür:

```json
{
  "items": [{"id":"00000000-0000-0000-0000-000000000001","action":"Edited","detail":"Başlık güncellendi.","field":"Title","oldValue":"Eski başlık","newValue":"Yeni başlık","createdAt":"2026-12-04T10:00:00Z","actorId":"00000000-0000-0000-0000-000000000002","actor":"Demo Personel"}],
  "totalCount": 1,
  "page": 1,
  "pageSize": 20
}
```

Kimlikler ve içerik temsili örnektir. Eski kayıtlardaki `field`, `oldValue`, `newValue` null değerleri aynen korunur.

| Parametre | Kabul edilen değer ve davranış |
| --- | --- |
| action | Created, Edited, StatusChanged, Assigned, Commented, TagAdded, TagRemoved |
| field | Title, Priority, Category, Description, Status, Assignment, Tag |
| actorId | Guid.Empty olmayan geçerli GUID; eşleşmeyen veya başka tenant kullanıcısı boş sonuç verir |
| from | Dahil başlangıç; ISO 8601, saniye ve açık zaman dilimi zorunlu |
| to | Hariç bitiş; ISO 8601, saniye ve açık zaman dilimi zorunlu |
| page | Varsayılan 1; mevcut liste standardıyla 1–100000 |
| pageSize | Varsayılan 20; 1–100 |

Tüm filtreler isteğe bağlıdır ve AND ile birleşir. İsimler ve enum metinleri büyük/küçük harfe duyarlıdır. Bilinmeyen parametre, boş değer, tekrar, geçersiz değer veya `from >= to` 400 ProblemDetails döndürür. Sıfır GUID reddedilir. Tarih biçimi `yyyy-MM-ddTHH:mm:ss[.fffffff]Z` veya `yyyy-MM-ddTHH:mm:ss[.fffffff]±HH:mm` olur (1–7 kesir hanesi). Saat dilimsiz tarih kabul edilmez; sorgudan önce UTC'ye çevrilir. URL'de pozitif offset işareti `%2B` olarak kodlanmalıdır.

Örnek: `GET /api/tickets/{id}/history?action=Edited&field=Title&from=2026-12-01T03:00:00%2B03:00&to=2026-12-05T00:00:00Z&page=1&pageSize=20`.

Filtreler SQL IQueryable üzerinde CountAsync ve sayfalamadan önce uygulanır. Sıra `CreatedAt DESC, Id DESC` şeklindedir. `totalCount` filtrelenmiş toplamdır; sınır dışındaki geçerli sayfa boş `items` döndürür. Page sınırı ve checked Skip hesabı integer overflow'u engeller. Count ve sayfa sorguları tek snapshot transaction'ında değildir; eşzamanlı yeni kayıtlar arasında toplam/sayfa değişebilir. Bu endpoint canlı akış için cursor pagination garantisi vermez.

### Filtre seçenekleri ve erişim

`GET /api/tickets/{id}/history/filter-options`:

```json
{"actions":["Created","Edited"],"fields":["Title"],"actors":[{"id":"00000000-0000-0000-0000-000000000002","displayName":"Demo Personel"}]}
```

Seçenekler yalnızca erişilen talebin bütün geçmişinden, benzersiz ve sıralı olarak üretilir. Null Field seçenek oluşturmaz. Parametresiz çağrılması önerilir; liste endpoint'inin geçerli filtre/sayfalama parametreleri gönderilirse doğrulanır ancak seçenekleri daraltmaz. Pasif kullanıcıların kimliği ve mevcut görüntüleme adı korunur; e-posta veya tenant kullanıcı listesi açılmaz. Geçmişi olmayan talepte üç boş dizi döner.

Her iki endpoint önce mevcut TicketAccess resource authorization ve tenant query filter ile talep erişimini doğrular: Customer kendi talebi, Admin/SupportAgent kendi tenant'ı. Erişilemeyen veya olmayan talep 404, geçersiz oturum 401 döndürür. Erişilemeyen talepte bozuk filtre de 404'tür. İstemciden tenant bağlamı alınmaz, IgnoreQueryFilters kullanılmaz. History ve kullanıcı okumaları AsNoTracking/projection ile yapılır; aktör başına ayrı istek/sorgu yoktur.

Mevcut `(TenantId, TicketId, CreatedAt)` index'i kapsam ve tarih koşullarını destekler. Id ikincil sırası ve diğer filtreler için sorgu planı ek sıralama/eleme yapabilir. Yük ölçümü olmadan yeni index eklenmedi; şema/migration değişmedi. Yeni Action/Field yazıcıları ileride eklenirse doğrulama listesi ve testler birlikte güncellenmelidir.

## ND-011 — Detay yanıtında geçmişi isteğe bağlı alma

`GET /api/tickets/{id}` optional `includeHistory` kabul eder:

| İstek | Davranış |
|---|---|
| Parametresiz | Önceki detay davranışı; tüm geçmiş dahil |
| `?includeHistory=true` | Aynı geçmiş sorgusu ve önceki sıralama/alanlar |
| `?includeHistory=false` | History sorgusu çalıştırılmaz; `history: []` döner |

Değer yalnızca küçük harfli `true` veya `false` olabilir. Eksik değer, boşluklu değer, `1`, `True` veya aynı/çelişkili tekrarlı değer 400 ProblemDetails döndürür. Mevcut ilgisiz query parametrelerini yok sayma davranışı değiştirilmedi. Parametre doğrulamasından önce mevcut Find/TicketAccess kontrolü çalışır: erişilemeyen veya olmayan talep 404, geçersiz oturum 401 olmaya devam eder. Customer yalnızca kendi talebini; personel yalnızca kendi firmasındaki talepleri okuyabilir.

Yanıt kökü değişmez: `ticket`, `comments`, `history`, `creator`, `tags`. Aşağıdaki örnekte ticket/comment/tag içerikleri kısaltılmıştır:

```json
{"ticket":{"id":"00000000-0000-0000-0000-000000000001"},"comments":[],"history":[],"creator":"Demo Kullanıcı","tags":[]}
```

`false` geçmişin veritabanında olmadığı anlamına gelmez; yalnızca bu yanıt için alınmadığını belirtir. Geçmiş kaydı olmayan talep her üç modda boş dizi döndürür. Geçmiş sorgusu koşullu dalın içindedir; önce sorgulayıp sonradan silme yapılmaz. Yorumlar ve diğer alanlar aynı biçimde alınır. Ayrı `/history` ve `/history/filter-options` endpoint'leri değişmedi. Yeni tablo, index veya migration yoktur.

Frontend entegrasyonu sonraki aşamadadır: detay çağrısı `/tickets/{id}?includeHistory=false` olarak değiştirilebilir; mevcut TicketHistoryPanel ayrı sayfalı endpoint'i kullanmaya devam etmelidir. Bu backend tesliminde frontend dosyaları değiştirilmediği için mevcut UI varsayılan olarak tüm geçmişi almaya devam eder. Yorumların tamamı da detayda kalır; bütün detay verisinin sayfalandığı iddia edilmez.

ND-011 frontend entegrasyonunda TicketDetailPage artık `includeHistory=false` gönderir; ayrı history ve filter-options sorguları korunur. Mevcut TypeScript TicketDetail sözleşmesinde history dizisi kalır. Bu ekranın history kaynağı boş detay dizisi değildir. Önceki backend tesliminde belirtilen entegrasyon bekleme durumu bu frontend değişikliğiyle giderilir.

## ND-012 — Talep özel notları

Özel notlar normal yorumlardan bağımsızdır. Yalnızca Admin ve SupportAgent kendi firmalarının erişilebilir taleplerinde kullanabilir. Customer, kendi talebinde dahi her iki endpoint için 403 alır; geçersiz oturum 401, yetkili personel için bulunmayan veya başka firmaya ait talep 404 döner.

### GET /api/tickets/{id}/internal-notes

İsteğe bağlı `page=1`, `pageSize=20`; page 1–100000, pageSize 1–100 aralığındadır. Geçersiz, boş veya tekrarlanan sayfalama parametreleri 400 döner. Sıralama `CreatedAt DESC, Id DESC`; filtre/sayfalama PostgreSQL üzerinde uygulanır. Sınır dışı sayfa boş items döndürür. Kapalı talepler okunabilir.

```json
{"items":[{"id":"00000000-0000-0000-0000-000000000001","body":"Destek ekibine özel bilgi.","author":"Demo Destek Personeli","createdAt":"2026-12-08T12:00:00Z"}],"total":1,"page":1,"pageSize":20}
```

### POST /api/tickets/{id}/internal-notes

```json
{"body":"Destek ekibine özel bilgi."}
```

Başarı: 201 ve GET items içindeki tek not ile aynı yapı; Location ilgili talebin özel not koleksiyonudur. Body zorunlu, en çok 4000 karakterdir; ham girdi uzunluğu doğrulanır, baş/son boşluklar temizlenir ve boş sonuç reddedilir. Geçersiz içerik veya kapalı talep 400 ProblemDetails döndürür. TenantId, AuthorId ve CreatedAt sunucuda belirlenir; istemcinin ek kimlik alanları kullanılmaz. Düzenleme/silme endpoint'i yoktur.

İstek version gerektirmez: transaction içindeki `SELECT FOR UPDATE` talep satırını kilitler ve güncel kapalı durumunu yeniden okur. Talep kapatma önce kilidi alırsa not reddedilir; not önce alırsa not commit edildikten sonra kapatma ilerler. Talebin mevcut optimistic concurrency mekanizması değiştirilmez.

Özel not eklenmesi Ticket Version, UpdatedAt, normal yorumlar, History, dashboard veya talep liste sıralamasını değiştirmez. Detay/history/filter-options yanıtlarına not veya not sayısı eklenmez. Başarısız not işlemi rollback olur. İçerik hata response'una veya uygulama loglarına yazılmaz; sensitive data logging açılmadı.

Frontend entegrasyonu: yalnızca personelde ayrı sorgu çalıştırın; Customer için katalog/not isteği oluşturmayın. Liste yanıtı `items/total/page/pageSize`, yazar alanı `author` string'dir. Kapalı talepte liste okunabilir, oluşturma kapalıdır. Başarılı POST sonrası yalnızca ilgili özel not listesini yenilemek yeterlidir; müşteri geçmişi değişmez. Bu aşamada frontend değiştirilmedi.

## ND-012 — Frontend özel not entegrasyonu

TicketInternalNotesPanel, talep detayında normal yorumlardan ayrı gösterilir. Auth store aboneliği Customer/oturumsuz kullanıcı için sorgu çalıştıran alt bileşeni oluşturmaz. Sorgu ve POST yardımcıları da güncel kullanıcı bağlamını doğrular; geçersiz talep kimliğinde sorgu devre dışıdır. Backend yetkilendirmesi asıl güvenlik sınırı olmaya devam eder.

Query Key: `['internal-notes', tenantId, userId, role, ticketId, page, 20]`. Başarılı POST yalnızca aynı kullanıcı ve talebin özel not sayfalarını invalidate eder; form temizlenir ve ilk sayfaya dönülür. Yorum, detay, dashboard ve geçmiş sorguları invalidate edilmez. Kullanıcı/tenant/rol/talep değişiminde panel key'i değişir ve yerel form state'i yeniden oluşturulur. Mevcut login/logout cache temizleme davranışı korunur; özel notlar tarayıcı storage'ına yazılmaz.

Kapalı talepte liste görünür, form görünmez. Başarısız POST yazılmış metni korur ve mevcut ApiError mesajını gösterir; sunucuda eşzamanlı kapatma nedeniyle 400 alınırsa otomatik tekrar gönderim yapılmaz. Kullanıcı detay verisini yenileyene kadar açık görünen form üzerinden tekrar deneme yapabilir; backend kapalı talebe yazmayı yine engeller. Oturum kaybında güvenlik gereği panel kaldırılır ve yerel taslak korunmaz. Bu aşamada backend veya migration değişmedi.

## ND-013 — Kişisel talep takip listesi

Admin ve SupportAgent, kendi firmalarındaki erişilebilir tüm talepleri (kapalı, kendisine/başkasına atanmış veya atanmamış) takip edebilir. Takip atama anlamına gelmez. Her kullanıcı yalnızca kendi kaydını yönetir; Admin başka kullanıcı adına işlem yapamaz. Bildirim, e-posta, takipçi sayısı/listesi ve frontend bu aşamanın kapsamı dışındadır.

| Endpoint | Başarı yanıtı |
|---|---|
| GET /api/tickets/{id}/watch | 200; `{"isWatching":true}` veya `{"isWatching":false}` |
| PUT /api/tickets/{id}/watch | 204; body gerektirmez, zaten varsa değişmez |
| DELETE /api/tickets/{id}/watch | 204; zaten yoksa da başarılıdır |

TenantId ve UserId yalnızca doğrulanmış CurrentUser'dan alınır. Gönderilen ek body/query kimlik alanları kullanıcı seçimi sağlamaz. PUT tekrarları CreatedAt'ı korur. Talep Version, UpdatedAt, durum, atama, yorumlar, geçmiş ve dashboard sayıları değişmez; mevcut response alanlarına takip bilgisi eklenmez.

Anonymous 401, Customer 403 alır. Yetkili personel için bulunmayan veya farklı tenant'taki talep 404 döner; mevcut Find/TicketAccess kontrolü yeniden kullanılır. Kapalı talep takibe engel değildir.

### watched filtresi

```text
GET /api/tickets?watched=true&page=1&pageSize=20
GET /api/tickets?watched=true&assignment=unassigned&status=Open&priority=High
GET /api/tickets?watched=true&mine=true
GET /api/tickets?watched=false
```

Yalnızca küçük harfli `true` ve `false` kabul edilir. Boş, farklı değer veya tekrarlanan parametre 400; Customer'ın geçerli true/false kullanımı 403'tür. Parametre yoksa veya false ise mevcut liste korunur. true, yalnızca oturum sahibinin takip ettiği talepleri sorgular. `mine` hâlâ talebi oluşturan kullanıcı anlamına gelir. Search, status, priority, categoryId, tagId ve atama filtreleriyle AND olarak birleşir. EXISTS sorgusu CountAsync ve pagination öncesinde uygulanır. Yanıt hâlâ items/total/page/pageSize'dır.

PUT, parametreli INSERT ON CONFLICT (TenantId, TicketId, UserId) DO NOTHING kullanır. DELETE, açık tenant/ticket/user koşullarıyla ExecuteDeleteAsync kullanır. Her SQL statement atomiktir; ayrı kontrol-sonra-ekle yarışı yoktur. Karma eşzamanlı PUT/DELETE'de son durum veritabanının işlem sırasına bağlıdır; bütün karma sıralar için sabit sonuç vaat edilmez. Beklenen PK çakışması dışında veritabanı hataları yutulmaz.

Kullanıcı Customer'a çevrilirse mevcut Security Stamp yenilemesi eski oturumu geçersiz kılar; yeni oturumdaki rol takibe erişemez. Eski takip kayıtları korunur, otomatik temizleme yapılmaz. Kullanıcı tekrar personel olursa aynı kayıtlara yeniden erişebilir. Frontend entegrasyonu için tekil GET ile kişisel durum, PUT/DELETE ile değişiklik ve watched=true ile liste kullanılabilir; takipçi listesi endpoint'i yoktur.

## ND-013 — Frontend takip listesi entegrasyonu

`/watched-tickets` mevcut TicketList ekranını watched modunda kullanır. Menü ve yeni StaffGuard yalnızca Admin/SupportAgent'a açıktır; AdminGuard değişmedi. Customer doğrudan URL'de mevcut unauthorized sayfasına, oturumsuz kullanıcı login'e yönlendirilir. Ek bileşen kontrolü de yetkisiz durumda liste sorgusunu oluşturmaz.

Normal liste URL'leri değişmez; takip modunda `watched=true`, mevcut `mine=false` ve tüm arama/durum/öncelik/atama/etiket/sayfa parametreleri birlikte gönderilir. `mine=true` başka ekranlarda hâlâ oluşturulan talepler anlamındadır. Takip listesi anahtarı `['tickets','watched',tenantId,userId,role,queryString]` biçimindedir. Böylece mevcut talep/etiket mutation'larının tickets prefix invalidation'ı bu listeleri de günceller. Filtre değişiminde sayfa 1 olur; daralan sonuçta sayfa son geçerli sayfaya düzeltilir.

TicketWatchButton, `['ticket-watch',tenantId,userId,role,ticketId]` anahtarını kullanır. GET tamamlanmadan PUT/DELETE düğmesi gösterilmez; hata false kabul edilmez. GET hatasında tekrar deneme vardır. Kapalı talepte de çalışır, Version veya body göndermez. useRef ve mutation pending/fetching durumları tekrar gönderimi engeller. Optimistic update yapılmaz; mutation tamamlanınca (ağ hatasında da) durum yeniden sorgulanır. Yalnızca o kullanıcının ilgili watch durumu ve takip listeleri invalidate edilir; dashboard/history/comments/internal notes tetiklenmez.

Watch yardımcıları her API çağrısında ve sonuç işlenirken güncel kullanıcı/tenant/rol ile oturum neslini doğrular. Logout–aynı kullanıcıyla yeniden login de eski kapsamı geçersiz kılar. Geciken callback yeni oturum sorgularını invalidate etmez. API istemcisindeki isteğe bağlı guard mevcut tüketicileri değiştirmeden bu kontrolü sağlar. Refresh başladığı andaki oturum değişmişse refresh sonucu auth store'a yazılmaz; normal aynı kapsamlı refresh çalışmaya devam eder. Sunucuya önceden ulaşmış mutation geri alınmaz; sonuç eski kapsamda kalır. Yeni bir HTTP istemcisi, storage veya bağımlılık eklenmedi.


## ND-017 — Logout ve refresh rotation güvenliği

Endpoint yolları ve login/refresh JSON response'u korunur. Yeni `nd_logout` cookie yalnızca logout yetkisi veren imzalı credential'dır; access token veya refresh token değildir. İstemci cookie içeriklerini okumamalı veya token olarak göndermemelidir. `credentials: include` mevcut davranıştır.

| İşlem | Cookie ve HTTP davranışı |
|---|---|
| Login | DB kaydı başarılı olduktan sonra `nd_refresh` ve `nd_logout` oluşturulur. |
| Refresh | Aktif session, süre, kullanıcı/tenant aktifliği, SecurityStamp, mevcut refresh hash ve Version doğrulanır. Koşullu yazma kaybedilirse 401; yeni Set-Cookie yoktur. Başarıda yalnızca refresh cookie yenilenir. |
| Legacy refresh | Logout cookie yoksa geçerli refresh ile yenileme sırasında logout credential eklenir. Var olan bozuk veya farklı kimliğe ait logout cookie için fallback yapılmaz; 401 döner. |
| Logout | İmzalı logout credential ile session/user/tenant/expiration eşleşmesi zorunlu. Refresh varsa aynı session ile tutarlı olmalıdır. Başarılı ve tekrarlanan geçerli iptal 204; iki cookie doğru path ile silinir. |
| Legacy logout | Logout credential yokken mevcut hash'i eşleşen refresh cookie desteklenir. Rotation'dan sonra artık eşleşmeyen legacy cookie için iptal garantisi yoktur: 401 döner. |
| Eksik/geçersiz kanıt | 401; başka session'a fallback veya cookie değişikliği yok. Cookie bulunmaması da revocation başarısı sayılmaz. |
| Origin | Mevcut izin verilen Origin kontrolü korunur; güvenilmeyen Origin 403. |

Her iki cookie `HttpOnly`, `SameSite=Strict`, `/api/auth` path ve Production'da `Secure` kullanır. Expiration mevcut yedi günlük mutlak session bitişidir; refresh bunu uzatmaz. Logout credential olmadan eski access token veya salt session ID logout yetkisi değildir. Access token süresi dolsa da geçerli logout credential çalışır.

Yeni refresh değeri `sessionId(N-format).randomSecret` biçimindedir. Tam değerin SHA-256 hash'i saklanır. Önek yalnızca iki cookie'nin session tutarlılığını denetler; yetki kanıtı değildir. Başka session'a ait güncel veya yeni biçimli stale refresh ile logout credential birlikte geldiğinde 401 döner. Eski biçimli, artık DB'de eşleşmeyen opaque cookie'nin hangi session'a ait olduğu belirlenemediğinden güvenli reddetme uygulanır. Yalnızca geçerli logout credential sunulması desteklenir.

Logout credential JWT: HS256, mevcut issuer, access token'dan farklı `aud=<Jwt:Audience>:logout`, `typ=novadesk-logout+jwt`, `purpose=novadesk.session.logout.v1`; `sid`, `uid`, `tid`, `exp` taşır. İmza, algoritma, type, audience, issuer, süre (clock skew=0) ve DB kimlik/expiration eşleşmesi doğrulanır. Payload şifreli değildir; credential loglanmamalıdır. Bearer API doğrulaması farklı audience nedeniyle credential'ı reddeder; refresh hash eşleşmesi de sağlanmaz.

Anahtar mevcut `Jwt:Key` secret yapılandırmasıdır. Yeni Data Protection key ring/volume eklenmedi. Container restart ve çoklu instance için aynı issuer/audience/key sağlanmalıdır; mevcut .env kalıcılığı korunur. Anahtar değişirse eski logout credential doğrulanmaz; bilinçli olarak geçerli refresh'e fallback yapılmaz. Anahtar rotasyonu/grace-key yönetimi eklenmedi; yeniden login gerekebilir. Testte ayrı servis instance'ları aynı anahtarla doğrulandı, gerçek çoklu instance deployment yapılmadı.

Frontend aşaması: 204 sunucu taraflı iptal onayıdır; 401/403/ağ hatasını başarılı logout gibi göstermeyin. Legacy stale-cookie için yeniden giriş/toparlanma akışı gerekir. Login/refresh/logout response sıralaması, eski logout callback'i ve cookie yarışları frontend aşamasında koordine edilmelidir. Backend yazması başarılı olduktan sonra gecikmiş refresh yanıtı gelebilir; o arada iptal edilen session'ın access/refresh credential'ları kullanılamaz. HTTP yanıt sıralaması DB atomikliğiyle garanti edilmez.

### ND-017 frontend tüketimi

Frontend login/logout işlemleri `loginSession` / `logoutSession` üzerinden, refresh ise mevcut `refresh` fonksiyonu üzerinden koordine edilir. Endpoint ve JSON sözleşmeleri değişmemiştir. Logout body/Bearer gerektirmez; tarayıcı iki HttpOnly cookie'yi `credentials: include` ile taşır.

Yalnızca **204** doğrulanmış çıkış kabul edilir. 401 (kanıt eksik/geçersiz), 403 (Origin), 429 (istek sınırı), 500+ (sunucu hatası) ve beklenmeyen diğer status'lar ayrı Türkçe gerekçeyle gösterilir. Network/timeout iptal onayı sayılmaz. Başarısız logout sonrasında yeni korumalı istekler, refresh ve login engellenir; tamamlanan transport sonrasında güvenli çıkış tekrar denenebilir. Kalıcı kanıt/Origin hatasında yöneticiden destek istenir. Bu koruma frontend yetkilendirmesinin backend kontrollerinin yerini aldığı anlamına gelmez.

30 saniye tamamlanmayan işlemde bekleme uyarısı gösterilir; transport sürerken retry yeni istek oluşturmaz. İşlem tamamlanmadan login ile cookie değiştirilmez. Süresiz transport ve cross-tab cookie yarışları için kesin toparlanma garantisi verilmez.
