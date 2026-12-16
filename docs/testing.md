# Test yaklaşımı

`dotnet test NovaDesk.sln` xUnit paketini çalıştırır. Domain geçiş matrisi, çözüm için atama, yeniden açma/kapatma tarihleri, farklı tenant/rol/sahip için resource handler ve tenant write guard test edilir. PostgreSQL gerektirmeyen bu testler tek başına veritabanı izolasyon kanıtı değildir.

`node scripts/smoke.mjs` çalışan Development API ve gerçek PostgreSQL üzerinde HTTP kabul testlerini yürütür. `.env` içinden port ve sentetik parola okur; alternatif API adresi `API_URL` process değişkeniyle verilebilir. Girişler, talep oluşturma/okuma/güncelleme akışı, durum geçişi, reopen, comments/history, pagination, validation, version conflict, admin yönetimi, son admin, token rotation/replay/logout ve tenant negatif senaryoları kapsanır.

Atlas ve Poyraz kullanıcılarıyla çift yönlü kaynak erişimi, başka firmanın kategorisi/personeli/kullanıcısı, rol kısıtları, aynı firmanın farklı Customer erişimi ve istemcinin TenantId/owner sahteciliği denenir. Meridyen seed'i de giriş ve listeyle doğrulanır. Script her çalıştırmada kapatılan bir talep ve pasifleştirilen sentetik bir kullanıcı bırakır. Mevcut iş verisini silmez. Development dışındaki ortama yönlendirmeyin.

Sonuçlar `TestResults/backend.trx` ve `TestResults/smoke.json` altında tutulur ve Git'e alınmaz. Teslim özetinde çalıştırma tarihi ve gerçek sayımlar `verification.md` içine yazılır. Bir kontrol başarısızsa test beklentisini gevşetmek yerine nedeni incelenir.

Frontend doğrulaması `npm run typecheck`, `npm run lint`, `npm run build` ile yapılır. Tarayıcı kontrolünde login, rol navigasyonu, liste, detay, yeni talep, yönetim formları ve responsive görünüm değerlendirilir. Mevcut kapsam tüm bileşen ve uç durumları kapsayan bir test sertifikası değildir.

GitHub Actions aynı backend/frontend kontrollerini, Docker config/build/start ve HTTP smoke akışını çalıştırır. Workflow'un yerel dosyasının bulunması uzaktaki çalışmanın başarılı olduğu anlamına gelmez; uzak CI ancak repository yayımlanıp çalışınca doğrulanır.

9 DTO validation regresyon testi boş/kısa başlık, enum değerleri, yorum, e-posta ve parola girdilerini kapsar. Görsel doğrulama için [manuel arayüz kontrol listesi](manual-ui-checklist.md) kullanılır.

ND-005 atama filtreleri `scripts/assignment-filters.mjs` üzerinden mevcut smoke akışında çalışır; ayrıca komut gerekmez. İki tenant için toplam 10 sentetik talep oluşturur ve bunları silmez. Kesin kayıt kimlikleri, sıralama, total/page/pageSize, birleşik filtreler, mine davranışı, Admin/SupportAgent/Customer yetkileri, hatalı parametreler ve çift yönlü tenant izolasyonu gerçek API/PostgreSQL üzerinde doğrulanır. Her çalıştırmanın benzersiz arama etiketi önceki test kayıtlarını ayırır.

## ND-006 ayrıntılı geçmiş kontrolleri

`node scripts/smoke.mjs`, mevcut kontrollerin yanında `detailed-history.mjs` içindeki alan bazlı history senaryolarını çalıştırır. Tek/çok alan, trim normalizasyonu, no-op ve stale no-op, durum akışı, atama/değiştirme/kaldırma, açıklama içeriğinin audit'te tutulmaması, Created/Commented uyumu, client audit spoofing ve iki yönlü tenant ihlalleri kontrol edilir. Başarısız isteklerin öncesi/sonrası ticket ve history karşılaştırılır.

İzole NovaDesk Development Compose ortamında ek PostgreSQL kontrolleri:

```powershell
$env:HISTORY_DB_CHECKS = '1'
try { node scripts/smoke.mjs } finally { Remove-Item Env:HISTORY_DB_CHECKS }
```

`history-postgres.mjs` Docker Compose project adını novadesk olarak sınırlar; API'nin oluşturduğu yeni fixture'ın aynı veritabanında olduğunu denetler. Parolayı komuta yazmadan container içindeki psql kullanılır; yeni paket kurulmaz. Standart smoke çalıştırması bu DB kontrollerini SKIP mesajıyla ayırır; ND-009 ile CI workflow'unda bu opt-in değişkeni de etkinleştirilmiştir.

- ActorId/TenantId gerçek history satırlarından doğrulanır; CreatedAt API senaryolarında işlem zaman aralığıyla karşılaştırılır.
- Yeni kolonları null olan eski Edited/Assigned/StatusChanged satırı API üzerinden okunur.
- Yalnızca yeni fixture TicketId'sini hedefleyen, benzersiz adlı geçici constraint trigger commit'e ertelenmiş exception üretir. Ticket ve history INSERT/UPDATE komutları sonrası commit başarısızlığında önceki snapshot'ın aynen kaldığı doğrulanır.
- Aynı fixture'a iki eşzamanlı API yazımı aynı Version ile gönderilir; test tetikleyicisi commit'i kısa süre geciktirir. Bir 200 ve bir 409, yalnızca kazanan talebe ait bir history kaydı beklenir.
- Trigger ve function finally içinde kaldırılır. Kontrolsüz süreç kesilmesi durumunda yalnızca bu testin nd006_ adlandırmalı nesneleri incelenmelidir; başka DB nesneleri veya veriler temizlenmemelidir.
- Yeni sentetik SupportAgent yalnızca test sırasında SQL ile pasif yapılarak tarihsel durum oluşturulur. Aynı pasif kişiye tekrar atama reddedilmeli; başka personele geçerken önceki ad korunmalıdır. finally kullanıcı aktifliğini geri getirir. Normal API'nin açık talepli personeli pasifleştirme yasağı değişmez.

Bu testleri production veya başka projelere yönlendirmeyin. Standart ND-006 akışı iki sentetik talep; opt-in DB akışı ayrıca iki talep ve bir sentetik personel bırakır. Önceki smoke fixture'ları da birikmeye devam eder; reset veya volume silme yapılmaz.

Migration öncesi backend yazmaları durdurularak pg_dump custom-format yedeği alınmalı, pg_restore --list ile arşiv okunabilirliği kontrol edilmelidir. Bu kontrol tam geri yükleme provası değildir. Bu teslimde yedek Git dışındaki .local/nd006 altında tutuldu. Migration öncesi/sonrası 14 uygulama tablosunun satır sayıları ve sıralı satır özetleri karşılaştırıldı; History karşılaştırmasında yalnızca yeni kolonlar, tablo listesindeyse migration metadata tablosu dışarıda bırakıldı. Model değişikliği kontrolü: `dotnet ef migrations has-pending-model-changes --project src/backend/NovaDesk.Api`.

## ND-007 etiket testleri

TagTests: Tag ve TicketTag için Added/Modified/Deleted tenant yazma koruması; null, boş ve 20 üstü hedef küme DTO kontrolleri. Bunlar gerçek PostgreSQL kontrollerinin yerine geçmez.

scripts/tagging.mjs mevcut smoke akışına dahildir. Admin CRUD, ad normalizasyonu/benzersizlik, 64 karakter sınırı, rol matrisi, tenant kapsamı, target set validation, 20 etiket sınırı, 8 KiB gövde sınırı, no-op, stale version, Closed kuralı, history snapshot'ları, etiket filtreleme ve birleşik filtre/pagination davranışı gerçek API üzerinde kontrol edilir.

Kontrollü DB testleri dahil yerel çalıştırma:

```powershell
$env:TAG_DB_CHECKS = '1'
$env:HISTORY_DB_CHECKS = '1'
try { node scripts/smoke.mjs } finally { Remove-Item Env:TAG_DB_CHECKS; Remove-Item Env:HISTORY_DB_CHECKS }
```

scripts/tagging-postgres.mjs yalnızca novadesk Compose PostgreSQL servisini kullanır; API fixture'ının aynı DB'de olduğunu doğrular. Composite PK, iki yönlü composite FK, Restrict Delete ve audit kullanıcı/tenant değerleri doğrudan PostgreSQL üzerinde sınanır. Değişmeyen TicketTag satırının xmin değeri, ekleme/kaldırmada yeniden yazılmadığını kanıtlamak için karşılaştırılır.

Benzersiz nd007_ isimli, yalnızca yeni sentetik kayıtlara koşullanan geçici trigger'lar kontrollü commit hatası ve eşzamanlılık penceresi oluşturur. Ticket/ilişki/history rollback; aynı version ile yarışan kümeler; duplicate oluşturma/düzenleme; bağlama ve silmenin iki lock sıralaması doğrulanır. Trigger/function finally ile kaldırılır; süreç zorla kesilirse bu test nesneleri ayrıca kontrol edilmelidir. Bu kontroller production üzerinde çalıştırılmamalıdır. Testler sentetik ticket, etiket, history kayıtları bırakır; önceki verileri veya volume'ları temizlemez. DELETE testleri yalnızca o koşunun oluşturduğu etiketlerde çalışır.

CI smoke adımına TAG_DB_CHECKS=1 eklendi; aynı PostgreSQL kontrolleri CI işine dahildir. ND-009 ile HISTORY_DB_CHECKS=1 de açıkça ayarlanmıştır. Workflow değişikliği uzak CI'ın çalıştığı anlamına gelmez. Komutlarda opt-in değişkeni yoksa DB kontrollerinin atlandığı açıkça yazdırılır.

Migration öncesi backend yazmaları durduruldu, pg_dump custom archive .local/nd007/pre-migration.dump içine alındı ve pg_restore --list ile okunabilirliği doğrulandı. Git dışındaki before/after özetleri yeni tablolar ve migration metadata haricindeki 14 mevcut tablonun tüm alanlarını karşılaştırır (ND-006 history alanları dahil). Bu kontrol tam geri yükleme provası değildir. Gerçek sayımlar ve tarih docs/verification.md içinde kaydedilir.


## ND-009 geçmiş filtreleme testleri

`HistoryQueryTests` varsayılanları, gerçek Action/Field değerlerini, GUID doğrulamasını, zaman dilimi/UTC dönüşümünü, kesirli saniyeleri, tarih aralığını, boş/tekrarlanan/bilinmeyen parametreleri ve Skip sınırını sınar. Bunlar HTTP veya PostgreSQL testlerinin yerine geçmez.

`scripts/history-filtering.mjs`, mevcut `scripts/smoke.mjs` akışından çağrılır. Her iki history endpoint'inde rol/resource yetkisi, Atlas–Poyraz çift yönlü izolasyon, 401/404/400, filtre birleşimleri, sayfalama, boş sonuç, eski detay sözleşmesi ve seçeneklerin talebe özgü olması API üzerinden kontrol edilir.

HISTORY_DB_CHECKS=1 ile yalnızca yeni sentetik taleplere kontrollü geçmiş satırları eklenir: tüm Action/Field değerleri, nullable eski kayıt, mikro-saniyeli ve eşit zamanlı kayıtlar, pasif personel ve boş geçmiş. PostgreSQL'in beklenen Id sırası API sayfalarıyla karşılaştırılır. UTC/offset eşdeğerliği, dahil/hariç sınırlar, bütün filtrelerin kesişimi ve tam seçenekler sınanır. Okumalardan önce/sonra tüm History tablosunun fingerprint'i karşılaştırılarak geçmişin değişmediği doğrulanır. Bu kontrol eşzamanlı dış yazma yapılmayan yerel test ortamı içindir.

CI'da HISTORY_DB_CHECKS=1 ve TAG_DB_CHECKS=1 birlikte ayarlanır. `CI` ortam değişkeni varken bu gruplardan biri kapalıysa smoke başarısız olur; sessizce atlamaz. Yerel çalıştırma için yukarıdaki iki değişkenli komut kullanılmalıdır. Testler yalnızca NovaDesk geliştirme veritabanına uygulanmalı; sentetik kayıtlar korunur ve production üzerinde çalıştırılmamalıdır. Yeni testler veri silmez, migration veya schema nesnesi eklemez. Önceki ND-006/ND-007 kontrollü hata testlerinin kendi geçici trigger temizliği devam eder.

## ND-009 frontend testleri

`npm --prefix src/frontend test` mevcut Node test runner ile historyFilters.test.ts dosyasını da çalıştırır. Yeni bağımlılık eklenmedi. CI mevcut npm test adımından bu dosyayı kapsar; workflow değişikliği gerekmez.

Yeni testler taslak/uygulanan filtre ayrımını, uygulama ve temizlemede ilk sayfayı, tekil/birleşik URL parametrelerini, boş değerlerin atlanmasını, talep/filtre/sayfa/boyut Query Key ayrımını, takvim tarihlerini ve sayfalama sınırlarını kapsar. Ayrı Node süreçlerinde TZ ayarlanarak İstanbul, UTC, New York ve Berlin dönüşümleri ile 23/25 saatlik günler sınanır. Gerçek QueryClient prefix invalidation kontrolü vardır; mutation'ın tarayıcıda tetiklenmesi otomatik DOM testi değildir.

Liste anahtarı `['ticket', ticketId, 'history', queryString]`, seçenek anahtarı `['ticket', ticketId, 'history-options']` olur. Mevcut detay mutation'larının `['ticket', id]` ve etiket işlemlerinin `['ticket']` invalidation çağrıları her iki yeni sorguyu kapsar. Talebe key verilmiş panel yeniden mount edilerek form/sayfa sıfırlanır; bunun gerçek navigasyon davranışı manuel listede yer alır.

4 Aralık 2026 yerel frontend koşusu: mevcut 208 + yeni 61 = 269/269 başarılı; atlanan veya başarısız test yok. Tarih testleri gerçek tarayıcı date input veya cihaz saat dilimi değiştirme testi değildir. Manuel kabul senaryoları [kontrol listesinde](manual-ui-checklist.md#nd-009--işlem-geçmişi-filtreleme-manuel-henüz-uygulanmadı) bulunur; kullanıcı tarafından henüz uygulanmadı.

## ND-011 detay optimizasyonu testleri ve ölçüm

`TicketDetailQueryTests` varsayılan, true/false ve geçersiz/boş/tekrarlanan değerleri sınar. `scripts/detail-optimization.mjs` mevcut smoke akışına eklenmiştir. Gerçek API'de üç rol için üç mod, yorum/etiket dahil diğer response alanlarının eşitliği, Customer ownership, iki yönlü tenant izolasyonu, 401/404/400, boş geçmiş ve ayrı history/options regresyonları sınanır. Önceki ND-009 filtreleme testlerinin tamamı çalışmaya devam eder.

HISTORY_DB_CHECKS=1 altında yeni sentetik boş geçmiş fixture'ı oluşturulur. Ardından yalnızca izole NovaDesk Development/CI DB'sinde kısa transaction içinde History tablosu ACCESS EXCLUSIVE ile kilitlenir. `true` isteğinin gerçek SELECT'i pg_stat_activity/pg_locks üzerinden beklerken yakalanır; `false` isteği aynı kilit sürerken tamamlanmalıdır. Kilit sonrası true isteği de tamamlanmalıdır. Bu pozitif kontrol, geçmiş sorgusunun atlandığını gerçek PostgreSQL üzerinde doğrular. EF log seviyesi veya kalıcı DB izinleri değiştirilmez. Kanıt TestResults/nd011-sql.json içine yazılır.

Kilit, tüm History okumalarını/yazmalarını kısa süre engelleyebilir: testi aktif kullanıcıların bulunduğu veya production ortamında çalıştırmayın. lock_timeout=2s, idle_in_transaction_session_timeout=15s uygulanır; finally ROLLBACK ve bağlantı kapanışıyla bırakılır. Mevcut kullanıcı verileri silinmez. Önceki smoke grupları ve yeni fixture'lar sentetik kayıt bırakır.

CI mevcut solution test adımı ve smoke import/çağrısı ile yeni kontrolleri kapsar; HISTORY_DB_CHECKS=1 ve TAG_DB_CHECKS=1 ayarları korunur. Uzak CI çalıştırılmadan başarı iddiası yapılmaz.

Ölçüm scripti değişiklikten **önce** `node scripts/detail-benchmark.mjs baseline`, backend güncellendikten sonra `node scripts/detail-benchmark.mjs after` ile kullanılır. `.env` geliştirme hesabını yalnızca login için okur; token/parolayı çıktı dosyasına yazmaz. Baseline yeni bir talep ve 30 yorum oluşturur (31 history kaydı). Aynı talebin verisinin değişmediği after aşamasında karşılaştırılır; baseline dosyası üzerine yeniden baseline çalıştırmak eski ölçümü değiştirir. Her varyant için 3 ısınma ve 15 ölçüm yapılır, after varyantları dönüşümlü çalışır. Byte sayısı UTF-8 JSON gövdesidir; header, TLS ve sıkıştırma maliyeti değildir. Süre HTTP isteği ve gövdenin tamamen okunması dahil istemci gözlemidir. Bu çalışma yük testi veya production benchmark değildir.

## ND-011 frontend entegrasyonu

Detay GET için tek frontend tüketicisi TicketDetailPage'dir. `ticketDetailQuery(id)` mevcut `['ticket', id]` anahtarını korur ve `includeHistory=false` gönderir. Detay response'unun history alanını kullanan bileşen yoktur; TicketHistoryPanel ayrı sayfalı kaynaktan çalışır. Başka bir full-history detay cache tüketicisi bulunmadığından aynı anahtarda farklı sözleşme çakışması yoktur. Ticket ve tag mutation prefix invalidation'ları değişmedi.

Yeni ticketDetail.test.ts mevcut npm test komutuna dahildir: üç rolün istek URL/authorization/credentials kontrolü, boş history dahil response korunması, cache ayrımı, aktif QueryObserver ile detay ve filtrelenmiş/sayfalı geçmiş/seçenek refetch'i, tag invalidation ve 404 davranışı sınanır. Fetch bu otomatik testlerde stub'dır; gerçek rol ekranları veya DOM render sonucu doğrulanmış değildir. Mevcut history/historyFilters testleri yerelleştirme, filtre ve sayfalama regresyonlarını kapsar.

7 Aralık 2026: mevcut 269 + yeni 7 = 276/276 frontend testi başarılı, 0 atlanan/başarısız. İlk typecheck test dosyasındaki readonly query key çıkarımı ve toSorted hedef lib uyumsuzluğunu yakaladı; test kodu uygun tip ve sort kullanımıyla düzeltildi. Son typecheck, lint ve production build sonuçları teslim raporunda belirtilir. CI mevcut npm test adımından yeni dosyayı çalıştırır; uzak CI bu görevde tetiklenmedi.

Son doğrulama: typecheck, ESLint ve production build başarılı. Yalnızca frontend Docker servisi --no-deps ile yeniden build/oluşturuldu; üç servis healthy, backend/PostgreSQL kimlik ve StartedAt değerleri değişmedi. Frontend Nginx proxy'sinden mevcut sentetik ölçüm talebiyle Customer, SupportAgent ve Admin için 16 gerçek HTTP kontrolü geçti: sunulan bundle, boş detay history ve diğer alanların eşitliği, ayrı geçmiş, filtre, ikinci sayfa ve seçenekler. Bu kontroller Node üzerinden gerçek HTTP kullanır; browser render veya kullanıcı etkileşimi testi değildir. Yeni talep/veri fixture'ı oluşturulmadı; test login oturumları logout ile kapatıldı. Sonuçlar Git dışı TestResults/nd011-frontend.log ve TestResults/nd011-frontend-http.json içindedir. Docker kurulumunda mevcut ESLint destek süresi ve esbuild install-script uyarıları görüldü; bağımlılıklar değiştirilmedi.

## ND-012 — Özel not güvenliği ve kabul testleri

`InternalNoteTests` Body sınırlarını, tenant dışı ekleme/değiştirme/silme ve tenant değiştirme korumasını, Global Query Filter metadata'sını, composite ilişkileri ve alan sınırını sınar. `scripts/internal-notes.mjs` mevcut smoke akışının parçasıdır.

Tam yerel API/PostgreSQL koşusu (yalnızca izole NovaDesk Development/CI veritabanında):

```powershell
$env:HISTORY_DB_CHECKS='1'
$env:TAG_DB_CHECKS='1'
$env:INTERNAL_NOTES_DB_CHECKS='1'
node scripts/smoke.mjs
```

CI üç bayrağı da zorunlu kontrol eder. Yeni script API yetki matrisi, iki yönlü tenant erişimi, sahte kimlik alanları, içerik/sayfalama sınırları, staff paylaşımı ve müşteri response'larının önce/sonra eşitliğini sınar. PostgreSQL grubu composite FK, eşit tarihli sıralama, silme koruması, eşzamanlı kapatma/not oluşturmanın iki sırası ve deferred trigger ile commit hatası/rollback senaryolarını kapsar. Kontrollü trigger'lar yalnızca yeni fixture kimliklerini etkiler, finally bloğunda kaldırılır; testler aktif kullanıcı ortamında çalıştırılmamalıdır. İçerik için benzersiz sentetik işaretin hata yanıtına ve koşu sırasında backend loglarına sızmadığı kontrol edilir.

Not ekleme öncesi/sonrası müşteri detay (varsayılan ve includeHistory=false), liste, dashboard, history ve history/filter-options yanıtları karşılaştırılır. Normal yorum regresyonu ve önceki smoke grupları korunur. Bu kontroller genel trafik zamanlama yan kanalı veya yük testi değildir. Liste count ve sayfa sorguları tek snapshot garantisi vermez. Tekrarlanan POST'lar ayrı not oluşturur; idempotency anahtarı eklenmedi.

Migration öncesi backend durdurularak pg_dump custom-format yedeği alındı; pg_restore --list ile okunabilirliği doğrulandı. Migration sonrası ve testlerden önce mevcut 16 veri tablosunun satır sayıları ve içerik MD5 özetleri eşitti; yeni InternalNotes tablosu boştu. Migration metadata'sı beklenen şekilde büyüdü. Yedek ve karşılaştırma çıktıları Git dışındaki .local/nd012 altında saklanır; hassas veri içerebileceğinden paylaşılmamalıdır. Tam yedekten geri yükleme testi yapılmadı. Smoke koşuları sentetik kayıt bırakır, mevcut kayıtlar silinmez.

8 Aralık 2026 ND-012 yerel doğrulama: backend 133 mevcut + 12 yeni = **145/145**, başarısız/atlanan 0. API/PostgreSQL 697 mevcut + 74 yeni = **771/771**, üç DB bayrağı açık, atlanan grup yok. Restore, Release build (0 uyarı/0 hata), EF pending model changes ve backend Docker build başarılı. Üç servis healthy; frontend/PostgreSQL container kimlikleri ve başlangıç zamanları değişmedi. Uzak GitHub Actions çalıştırılmadı; yeni kontroller mevcut pipeline'a eklendi. Frontend testleri bu backend görevinde yeniden çalıştırılmadı.

## ND-012 — Frontend doğrulaması (8 Aralık 2026)

Mevcut Node test altyapısına `internalNotes.test.ts` eklendi. `npm test` 276 mevcut + 24 yeni = **300/300** başarılı, başarısız/atlanan 0. Yeni kontroller rol kuralları, doğrudan queryFn/POST çağrısında Customer engeli, geçersiz talep kimliği, içerik sınırları, GET/POST sözleşmesi, 400/401/403/404 hata yönetimi, kullanıcı/tenant/rol/sayfa cache ayrımı, eski oturumla sorgu oluşturmanın reddi ve yalnızca ilgili özel not sayfalarının invalidation'ını sınar. Fetch otomatik birim kontrollerinde stub'dır. QueryClient gerçek nesnesi kullanılır; clear sonrası veri kalmadığı sınanır. Gerçek logout düğmesi etkileşimi manuel kontrol kapsamındadır.

Typecheck, ESLint ve production build başarılı. Paket bağımlılığı eklenmedi; package.json yalnızca test komutuna yeni dosyayı dahil eder. Mevcut CI `npm --prefix src/frontend test` adımı yeni testleri kapsar; CI dosyası değiştirilmedi ve uzak CI çalıştırılmadı.

Yalnızca frontend Docker servisi --no-deps ile yeniden oluşturuldu. Backend ve PostgreSQL container kimlikleri ve StartedAt değerleri değişmedi; üç servis healthy. Build sırasında eslint@9.39.5 destek süresi ve esbuild@0.28.2 postinstall allowScripts uyarıları görüldü; kapsam dışı bağımlılık güncellemesi yapılmadı.

Frontend Nginx proxy'si üzerinden **36/36 gerçek HTTP kontrolü** geçti: bundle sunumu, üç rolün login'i, iki personelin not ekleme/okuma ve sayfalaması, Customer/kimliksiz erişim engeli, 400/404, müşteri detayının değişmemesi, geçmişe not eklenmemesi, kapalı talepte okuma/yazma kuralları. Bir sentetik talep ve iki özel not oluşturuldu; mevcut kayıtlar silinmedi. Sonuçlar Git dışı TestResults/nd012-frontend-http.json içindedir. HTTP testleri tarayıcı render veya DOM etkileşimini doğrulamaz.

Form sıfırlama, ilk sayfaya dönüş, başarısız mutation sonrası taslak korunması, hızlı çift tıklama engeli, kapalı form görünürlüğü, responsive görünüm ve klavye/focus kontrolleri kod incelemesine ek olarak manuel doğrulama gerektirir. Mevcut test altyapısı DOM çalıştırmaz; bu davranışlar otomatik olarak başarılı sayılmadı. [Manuel kabul listesi](manual-ui-checklist.md) güncellendi.

## ND-013 — Watchlist testleri

WatchlistTests; watched parametresinin yok/true/false/geçersiz/tekrarlı biçimlerini, tenant dışı yazma ve eksik tenant engelini, composite model ilişkilerini, tek ek indeksi ve üretilen EXISTS SQL'ini denetler. InMemory provider kullanılmaz; model testleri Npgsql üzerinden SQL üretir, DB erişimli kontroller aşağıdaki gerçek PostgreSQL grubundadır.

`scripts/watchlist.mjs`, smoke akışında eski grupların ardından çalışır. Tam koşu:

```powershell
$env:HISTORY_DB_CHECKS='1'
$env:TAG_DB_CHECKS='1'
$env:INTERNAL_NOTES_DB_CHECKS='1'
$env:WATCHLIST_DB_CHECKS='1'
node scripts/smoke.mjs
```

CI dört bayrağı da zorunlu tutar; birinin eksikliği koşuyu başarısız yapar. Yerelde WATCHLIST_DB_CHECKS yoksa PostgreSQL grubunun atlandığı açıkça yazılır; böyle bir koşu tam kabul sayılmaz. Yeni birim testleri solution test adımında otomatik bulunur. Uzak CI çalıştırılmadan başarı iddia edilmez.

API senaryoları: ilk/tekrar PUT ve DELETE, GET durumu, Admin/SupportAgent/Customer/anonymous matrisi, iki yönlü tenant ve aynı tenant kullanıcı izolasyonu, sahte body kimlikleri, kapalı talep, mine/assignment/status/priority/category/tag birleşimleri, count/sayfalama ve false/parametresiz eşitliği. Müşteri detay/liste/dashboard/history/options yanıtları önce/sonra karşılaştırılır. Yeni sentetik personelin rolü Customer'a çevrilerek eski token'ın 401, yeni token'ın 403 aldığı ve DB kaydının kaldığı kontrol edilir; mevcut personellerin rolü değiştirilmez.

DB grubu CreatedAt korunması, PK ve iki yönlü FK kısıtlarını, 6 paralel PUT, 6 paralel DELETE ve karma işlemleri sınar. Fixture'a özel kısa BEFORE INSERT gecikmesi PUT isteklerinin örtüşmesini sağlar; tek satır ve 204 yanıtları beklenir. Karma PUT/DELETE son durumunun işlem sırasına bağlı olması nedeniyle 0 veya 1 kayıt kabul edilir. Ayrı kontrollü trigger hatasıyla ilgisiz DB hatasının 500 olarak kaldığı ve başarısız insert'in kayıt bırakmadığı doğrulanır. Trigger/function finally içinde kaldırılır. Testler yalnızca izole Development/CI DB'sinde çalıştırılmalıdır; sentetik talep/etiket/kullanıcı/takip kayıtları kalır.

Migration öncesi yalnızca backend durdurularak pg_dump custom-format yedeği alındı; pg_restore --list okunabilirliği doğruladı. Migration sonrası testlerden önce 17 mevcut veri tablosunun satır sayısı ve içerik MD5 özetleri aynı, yeni Watchers boştu. Yedek/özetler Git dışı .local/nd013 içindedir; paylaşılmamalıdır. Tam yedekten geri yükleme, yük testi ve bütün olası concurrency sıralarının kapsamlı ispatı yapılmadı. Count ve sayfa sorguları ortak snapshot garantisi vermez.

9 Aralık 2026 yerel sonuç: **161/161 xUnit** (145 mevcut + 16 yeni) ve **891/891 API/PostgreSQL kontrolü** (771 mevcut + 120 yeni), başarısız/atlanan 0. Dört DB_CHECKS grubu etkin çalıştı. Restore, Release build (0 uyarı/0 hata), backend Docker build ve EF pending model changes kontrolü başarılı. Frontend testleri backend kapsamındaki bu görevde yeniden çalıştırılmadı. Uzak GitHub Actions tetiklenmedi; test grubu yalnızca mevcut pipeline'a bağlandı.

## ND-013 — Frontend test ve teslim kanıtı

9 Aralık 2026: **336/336 frontend testi** başarılı (300 mevcut + 36 yeni), başarısız/atlanan 0. `watchlist.test.ts` mevcut Node test komutuna eklendi. Rol/oturumsuz engeli, GET/PUT/DELETE ve body olmayan 204, watched URL, mevcut filtre/mine davranışı, filtre sayfa reset'i, cache anahtar ayrımı, hedefli invalidation, 400/401/403/404/500 hataları, geciken yanıt/callback ve refresh oturum yarışı, normal refresh ve geçersiz sayfa hesabı sınandı. Gerçek QueryClient kullanılır; fetch bu otomatik testlerde stub'dır. Menü/guard render'ı, hızlı tıklama, pending düğmesi ve gerçek sayfa navigasyonu otomatik DOM testi olarak doğrulanmadı.

Typecheck, ESLint ve production build başarılı. Yalnızca frontend Docker servisi yeniden build/oluşturuldu; backend ve PostgreSQL container kimlikleri ve StartedAt değerleri değişmedi. Üç servis healthy. Docker'da eslint@9.39.5 destek süresi ve esbuild@0.28.2 postinstall/allowScripts uyarıları tekrar görüldü; ND-008 takibi korunur, sürümler değiştirilmedi.

Frontend Nginx proxy'si üzerinden **51/51 gerçek HTTP kontrolü** geçti: SPA route/bundle sunumu, Admin/SupportAgent PUT/DELETE tekrarları, kişisel liste ayrımı, Customer/anonymous engeli, iki yönlü tenant izolasyonu, status/priority/assignment filtreleri, kapalı talep ve müşteri detay verisinin değişmemesi. Atlas ve Poyraz'da toplam iki sentetik talep oluşturuldu; Atlas talebi test içinde kapatıldı. Poyraz test takibi ve sentetik talepler korunur; mevcut kayıtlar silinmedi. Test oturumları logout ile kapatıldı. Kanıt TestResults/nd013-frontend-http.json ve nd013-frontend-tests.log içindedir; Git'e eklenmez. Bu HTTP kontrolleri frontend React etkileşimlerini veya ekran görünümünü kanıtlamaz.

CI mevcut npm test komutuyla yeni dosyayı kapsar; CI dosyası değiştirilmedi, uzak CI çalıştırılmadı. Backend testleri bu frontend görevinde yeniden çalıştırılmadı. Yeni WatchButton main/pages bileşenlerinden yardımcı import etmez; yeni circular dependency eklenmedi. Mevcut main/pages bağımlılığı kapsam dışıdır. Liste sayfa boyutu mevcut 10 standardıyla uyumludur; yük testi veya tam tarayıcı otomasyonu yapılmadı. [Manuel liste](manual-ui-checklist.md) uygulama bekliyor.

## ND-015 — Merkezi session scope ve güvenli retry

`api.ts` session generation ve tenant/kullanıcı/rol kapsamının tek sahibidir. `auth.set` açık login/logout geçişidir; aynı kullanıcıyla yeniden login dahil generation değişir. Başarılı, aynı kimlikli access token refresh generation değiştirmez. İlk açılıştaki null session refresh'i bootstrap olarak yeni session oluşturabilir. Watchlist kendi sayacını tutmaz; mevcut istek ve callback guard'ları merkezi generation kullanır.

Yetkili API çağrısı başlangıç kapsamını yakalar. Fetch, refresh, JSON parse ve retry sınırlarında kapsam doğrulanır; GET/POST/PUT/DELETE yeniden gönderimi aynı kapsamı kullanır. Gecikmiş 401 sırasında token zaten yenilenmişse ikinci refresh yerine güncel token ile tek retry yapılır. `SessionScopeError`, ApiError'ın ayırt edilebilir alt türüdür (yerel hata sınıflandırması için status 401); TanStack Query bu hatayı otomatik tekrar denemez. Diğer query hataları için mevcut bir retry korunur. Login/logout/refresh geçiş endpoint'lerinin özel davranışı ve auth endpoint'lerinde otomatik refresh yapılmaması korunur; `/auth/me` ve `/auth/password` kapsam kontrolüne dahildir.

Single Flight kaydı generation'a bağlıdır. Eski Promise yeni oturum tarafından paylaşılmaz ve finally yalnızca kendi kaydını temizler. Bekleyen refresh sırasında session değişirse HttpOnly cookie sırası belirsiz kabul edilir: yeni refresh paralel başlatılmaz; eski işlem tamamlandıktan sonra da açık, yeni bir login yapılana kadar otomatik refresh reddedilir. Yeni session'ın mevcut access token'ıyla yeni istekler çalışabilir. Bu bilinçli fail-closed davranışıdır; cookie'nin sunucuda/tarayıcıda geri alınması değildir. Refresh farklı kullanıcı/tenant/rol döndürürse sonuç benimsenmez, mevcut JS oturumu kapatılır ve yeniden giriş gerekir. Refresh network hatasının mevcut oturumu kapatma politikası değiştirilmedi.

`auth.test.ts` npm test komutuna dahildir. 34 yeni kontrol; eşzamanlı/gecikmiş 401, token/body/method korunması, dört HTTP metodunda oturum değişimi, aynı kullanıcıyla yeniden login, bootstrap, null-to-null logout, refresh sırasında login/logout, generation değişiminde eski Promise'in reddi ve güvenli yeniden giriş sonrası Single Flight, farklı refresh kimlikleri, JSON parse/network gecikmeleri, gerçek QueryClient retry politikası, 204/ProblemDetails ve internal note POST regresyonunu sınar. Fetch yanıtları kontrollü stub ve deferred Promise ile üretilir; tarayıcı cookie davranışı veya DOM etkileşimi doğrulanmaz.

10 Aralık 2026 yerel doğrulama: **336 mevcut + 34 yeni = 370/370 frontend testi**, **161/161 mevcut xUnit testi**, **891/891 mevcut API/PostgreSQL kontrolü** başarılı; başarısız/atlanan 0. Backend restore/Release build, frontend typecheck, ESLint ve production build başarılı. API koşusunda HISTORY_DB_CHECKS, TAG_DB_CHECKS, INTERNAL_NOTES_DB_CHECKS ve WATCHLIST_DB_CHECKS birlikte 1 olarak ayarlandı. Yeni backend testi eklenmedi. Smoke koşusu mevcut yaklaşımıyla sentetik kayıt bırakır. Kanıtlar Git dışındaki TestResults/nd015-* dosyalarındadır. Mevcut CI npm test adımı yeni frontend dosyasını kapsar; uzak CI çalıştırılmadı.

ND-016–ND-019 kapsamında takip edilecek açık konular bu değişiklikle tamamlanmış sayılmaz: genel mutation callback kapsam koruması, backend logout/rotation ve Set-Cookie yarışları, çoklu sekme koordinasyonu ve refresh network-error politikası. Bu numaraların ayrıntılı görev tanımları repository'de bulunmadığından burada ayrıca numara/konu eşlemesi üretilmedi. Cookie belirsizlik bayrağı yalnızca mevcut JavaScript çalışma bağlamındadır; reload/çoklu sekme için sunucu güvenliği garantisi değildir. Sunucuda tamamlanmış mutation oturum değişikliğiyle geri alınmaz.

Manuel kabul (otomatik DOM doğrulaması değildir):

1. Üç rolle login, sayfa yenileme/bootstrapping ve logout; mevcut navigasyonun korunması.
2. Access token süresi dolduğunda eşzamanlı liste/detay isteklerinin yenilenip devam etmesi.
3. Geciktirilmiş eski GET/POST yanıtı sırasında kullanıcı değişimi; eski işlemin yeni kullanıcıyla tekrar gönderilmemesi.
4. Aynı kullanıcıyla logout/login sırasında eski yanıtların reddi.
5. Refresh beklerken logout/login; belirsiz cookie durumunda paralel refresh olmaması ve eski işlem tamamlandıktan sonra yeni login ile toparlanma.
6. Watchlist ve özel not işlemleri; mevcut rol engelleri, normal refresh ve hata mesajlarının korunması.

ND-015 Docker doğrulaması: yalnızca frontend imajı build edildi ve `docker compose up -d --no-deps --wait frontend` ile container yenilendi. Üç NovaDesk servisi healthy; backend ve PostgreSQL container kimlikleri ile StartedAt değerleri aynı kaldı. Backend readiness JSON yanıtı ve frontend HTML/yeni bundle HTTP 200 ile doğrulandı. ESLint 9.39.5 destek süresi ve esbuild 0.28.2 postinstall/allowScripts uyarıları tekrar görüldü; paket sürümleri değiştirilmedi. Gerçek tarayıcı, çoklu sekme ve Set-Cookie yarışları çalıştırılmadı.

## ND-020 — NuGet güvenlik düzeltmesi (10 Aralık 2026)

[PR #11](https://github.com/rabiaakdas/novadesk/pull/11), `14682c2` commit'i için [CI #28 / run 48531509364](https://github.com/rabiaakdas/novadesk/actions/runs/48531509364) log arşivinin tamamı indirildi ve incelendi. Host restore/build/test adımları başarılı; Docker backend restore NU1902 ve NU1903 nedeniyle başarısız, API smoke adımı atlanmıştı. TreatWarningsAsErrors güvenlik uyarılarını doğru biçimde hata yaptı.

| Bağımlılık | Önce | Sonra | Gerekçe |
| --- | --- | --- | --- |
| Microsoft.AspNetCore.Identity.EntityFrameworkCore | 10.0.15 direct | 10.0.16 direct | CVE-2026-136581, moderate; ilk düzeltilmiş .NET 10 sürümü |
| Microsoft.Bcl.Cryptography | 10.0.2 transitive | 10.0.16 direct override | CVE-2026-128145, high; transitive zincirde güvenli minimum sürümü seçtirmek |
| Microsoft.EntityFrameworkCore.Design | 10.0.15 | 10.0.16 | Identity'nin gerektirdiği EF Core/Relational 10.0.16 ile tasarım zamanı uyumu |
| dotnet-ef (yerel araç manifesti) | 10.0.15 | 10.0.16 | EF araç/runtime patch uyumu |

Cryptography zinciri: JwtBearer 10.0.15 → IdentityModel.Protocols.OpenIdConnect 8.19.2 → IdentityModel.Tokens 8.19.2 → Bcl.Cryptography. IdentityModel.Tokens en az 10.0.2 talep ettiği için yalnızca Identity güncellemesi bu açığı gidermez. Direct override üst kimlik doğrulama paketlerini gereksiz güncellemeden 10.0.16'yı seçtirir. JwtBearer/OpenApi 10.0.15 ve Npgsql provider 10.0.4 korundu. Npgsql'nin EF Core aralığı `[10.0.15, 11.0.0)` olduğundan 10.0.16 uyumludur. EF Core/Abstractions/Analyzers/Relational ve Design'ın DependencyModel bağımlılığı 10.0.16'ya çözümlendi; test projesindeki Identity.Core/Stores da 10.0.16 oldu.

Resmî kaynaklar: [Identity güvenlik bildirimi](https://github.com/advisories/GHSA-47j5-f64q-w7xc), [Cryptography güvenlik bildirimi](https://github.com/advisories/GHSA-jhxf-6qff-p2jg), [Identity NuGet](https://www.nuget.org/packages/Microsoft.AspNetCore.Identity.EntityFrameworkCore/10.0.16), [Cryptography NuGet](https://www.nuget.org/packages/Microsoft.Bcl.Cryptography/10.0.16), [EF Design NuGet](https://www.nuget.org/packages/Microsoft.EntityFrameworkCore.Design/10.0.16), [dotnet-ef NuGet](https://www.nuget.org/packages/dotnet-ef/10.0.16).

Yerel/CI farkı: eski paketlerle `dotnet restore NovaDesk.sln --force --no-http-cache -p:NuGetAuditMode=all` yerelde aynı NU1902/NU1903 hatalarını yeniden üretti. Önceki no-op restore veya önbellekteki audit verisi güvenlik garantisi değildir. Yerel SDK 10.0.401; CI host ve başarısız Docker build SDK'sı 10.0.405. Docker SDK image digest'i CI loguyla eşleşti. Dolayısıyla fark yalnızca SDK sürümüne bağlanamaz. NuGet feed/cache/tazelik farkı olası açıklamadır; önceki başarılı host restore'un aldığı VulnerabilityInfo yanıtı ve cache içeriği loglanmadığından kesin neden bağımsız doğrulanamadı.

Doğrulama sonuçları:

- Güncelleme sonrası force/no-http-cache restore başarılı. `dotnet list NovaDesk.sln package --vulnerable --include-transitive --format json` iki projede de bilinen açık bildirmedi. NuGetAudit=true, NuGetAuditMode=all, NuGetAuditLevel=low ve API TreatWarningsAsErrors=true korunuyor; suppression eklenmedi.
- Backend Release build: 0 uyarı/0 hata; mevcut xUnit **161/161**, başarısız/atlanan 0.
- dotnet-ef 10.0.16 ile pending model changes yok; migration oluşturulmadı.
- Mevcut frontend **370/370**, typecheck, lint ve production build başarılı; ND-015 kaynakları ve frontend bağımlılıkları değişmedi.
- `docker compose build --pull --no-cache backend` başarılı; restore/publish adımları yeniden çalıştı. Yalnızca backend `--no-deps` ile yenilendi. Runtime ve ASP.NET Core shared framework **10.0.16**. Üç servis healthy; frontend/PostgreSQL kimlik ve StartedAt değerleri değişmedi.
- HISTORY_DB_CHECKS, TAG_DB_CHECKS, INTERNAL_NOTES_DB_CHECKS ve WATCHLIST_DB_CHECKS birlikte etkin: mevcut API/PostgreSQL **891/891**, atlanan/başarısız kontrol yok. Smoke koşusu yeni sentetik kayıtlar bırakır; mevcut veriler silinmedi.
- Backend readiness ve frontend HTTP 200, frontend proxy üzerinden kimliksiz API isteği beklenen 401. Git diff whitespace kontrolü başarılı.

Kanıtlar Git dışındaki TestResults/nd020-* dosyalarındadır. Yeni test eklenmedi. Uzak CI yeniden çalıştırılmadı; run #28 hâlâ başarısız geçmiş koşudur. PR kapatılmadı; commit/push yapılmadı. NuGet audit, tüm işletim sistemi veya runtime güvenliğinin sertifikası değildir. Yerel host runtime 10.0.12 olarak kaldı; host SDK/runtime güvenlik bakımı ayrıca gerekir. Sistem araçları güncellenmedi. Docker ortamındaki runtime 10.0.16 ile API regresyonları doğrulandı. Gelecekteki yeni güvenlik bildirimleri için audit tekrar çalıştırılmalıdır.


## ND-016 — Mutation callback ve cache izolasyonu

Mevcut `auth.scope()` / `auth.isCurrent()` ve `SessionScopeError` kullanılır; yeni auth store veya generation sistemi yoktur. `useSessionMutation` kullanıcı `mutate` çağrısını yaptığında scope, benzersiz işlem kimliği, değişken kopyası ve render içindeki kaynak/callback bağlamını yakalar. `sessionMutationOptions` mutationFn öncesinde ve sonrasında scope kontrolü yapar; aynı scope API guard mekanizmasına aktarılır. Callback'ler yalnızca güncel scope için çalışır; SessionScopeError iş hatası olarak ele alınmaz. Mutation retry kapalıdır.

Dokuz üretim mutation bağlantısı: CreateTicket, TicketDetailPage, UserManagement, TenantSettings, Profile, TagManagement, TicketTagsPanel, TicketInternalNotesPanel ve TicketWatchButton. TicketTagsPanel'deki eski scope hatası artık tags cache invalidation oluşturmaz; geçerli oturumdaki 409 conflict davranışı korunur. Watchlist'in kendi guard ve hedefli invalidation kontrolleri de korunur.

Callback içinde await sonrasında yeni bir yan etki yapılacaksa context.check() veya context.effect() kullanılmalıdır; yardımcı keyfi callback kodunu otomatik olarak kesemez. Mevcut üretim callback'lerinde invalidation await'inden sonra yeni bir UI/cache etkisi yoktur. Yerel cleanup ortak cache veya mesaj değiştirmemelidir. Hook, cleanup'ın yalnızca sahibi olduğu aktif işlem kilidini kaldırmasına izin verir. Generation değişiminde authenticated Layout yeniden mount edilir; eski mutation error/success/pending durumları ayrıca maskelenir. Normal token refresh generation değiştirmediğinden işlemler devam eder.

Doğrulama (ND-016 yerel koşusu):

- Frontend: mevcut 370 + yeni 32 = **402/402**, başarısız/atlanan 0. Typecheck, ESLint ve production build başarılı.
- Backend restore ve Release build başarılı; build 0 uyarı/0 hata. Mevcut xUnit **161/161**, başarısız/atlanan 0.
- HISTORY_DB_CHECKS, TAG_DB_CHECKS, INTERNAL_NOTES_DB_CHECKS ve WATCHLIST_DB_CHECKS birlikte etkin: API/PostgreSQL **891/891**. Yeni backend/API testi eklenmedi. Sentetik test kayıtları yerel veritabanında kalır.
- Yeni test dosyası npm test listesine eklendi; mevcut CI bu komutu kullanır. Uzak CI çalıştırılmadı.

`sessionMutation.test.ts` gerçek QueryClient/MutationObserver, deferred Promise, kontrollü fetch ve yan etki sayaçları kullanır. Kullanıcı/tenant/rol değişimi, aynı kullanıcıyla yeniden login, başlamadan önce scope kaybı, API sonrası callback öncesi scope kaybı, callback await sınırı, cache clear/observer detach, değişken ve callback bağlamının sabitlenmesi, normal refresh, SessionScopeError ve cleanup sahipliği sınanır. Dokuz üretim bileşeninin gerçek mutation tanımları TypeScript transpilation ve mocked React hooks ile yüklenerek güncel/eski scope senaryolarında çalıştırılır; fetch sayısı, Authorization ve refresh testinde body kontrol edilir. Bu yöntem gerçek DOM, router veya React lifecycle otomasyonu değildir.

Kanıtlar Git dışındaki `TestResults/nd016-*` dosyalarındadır. Tekrarlanan koşular test sayısına eklenmez. [Manuel kabul listesi](manual-ui-checklist.md#nd-016--mutation-callback-ve-cache-izolasyonu) tarayıcıda ayrıca uygulanmalıdır. ND-017 cookie/logout rotation, ND-018 cross-tab ve ND-019 refresh resilience kapsam dışıdır. İstemci scope koruması sunucuda tamamlanan işlemi geri almaz.

ND-016 Docker/HTTP doğrulaması: yalnızca frontend build ve --no-deps ile yenilendi. Üç servis healthy; backend ve PostgreSQL container kimlikleri ve StartedAt değerleri değişmedi. Son frontend bundle HTTP 200 ile sunuluyor; backend readiness 200, kimliksiz frontend proxy API isteği 401. Build sırasında mevcut ESLint 9.39.5 destek süresi ve esbuild 0.28.2 postinstall/allowScripts uyarıları görüldü; bağımlılık güncellenmedi.


## ND-017 — Logout credential ve atomik rotation regresyonları

`LogoutCredentialTests.cs` imza/key uyumu, expiry, SessionId/UserId/TenantId bağlama, audience/issuer/type/purpose ayrımı, bozuk kanıt, sabit credential ve Development/Production cookie seçeneklerini sınar. Test secret'ları yalnızca sentetiktir; gerçek anahtar kaynak koduna yazılmaz.

`scripts/auth-rotation.mjs`, mevcut smoke paketinin sonunda çalışır. `AUTH_DB_CHECKS=1` yeni zorunlu CI grubudur; HISTORY_DB_CHECKS, TAG_DB_CHECKS, INTERNAL_NOTES_DB_CHECKS ve WATCHLIST_DB_CHECKS korunur. CI başlangıç assertion'ı beş flag'den biri eksikse başarısız olur. Yerelde yeni flag yoksa açık SKIP mesajı verilir; tam doğrulama için beşi de 1 olmalıdır.

Gerçek HTTP/PostgreSQL senaryoları: normal login/refresh/logout, eski refresh ile yeni proof üzerinden iptal, eski/yeni access reddi, proof'un refresh/API yerine kullanılamaması, expired access ile logout, sahte ID/bozuk/expired/wrong-purpose proof, kullanıcı/tenant uyumsuzluğu, iki cihaz ve farklı cookie eşleşmesi, legacy geçiş, tekrar logout, Origin reddi, iki cookie'nin set/delete seçenekleri ve başarısız refresh'te Set-Cookie yokluğu.

Concurrency testleri session satırını ayrı psql transaction'ında kilitler. pg_stat_activity üzerinde iki UPDATE'in kilitte beklemesi doğrulanır; sonra kilit bırakılır. Refresh-first, logout-first, iki logout ve iki refresh sıraları deterministiktir. Yarış sırası için rastgele sleep kullanılmaz. Auth rate limit gevşetilmez; test grubu ve istek bütçeleri arasında 61 saniyelik rate-limit pencere beklemesi vardır. Bu süre concurrency kanıtı olarak kullanılmaz ve CI süresini uzatır.

Testler yalnızca yeni login session kayıtlarını doğrudan değiştirir; legacy fixture için yeni session'ın hash'i eski opaque biçime dönüştürülür. Finally bloğu yalnızca bu fixture session'larını iptal eder. Önceden mevcut session'lar topluca iptal edilmez; önceki smoke grubunun sentetik ürün kayıtları DB'de kalır. Test anahtarı .env/CI secret yapılandırmasından bellekte okunur; loglanmaz.

Gerçek tarayıcı cookie uygulama sırası, çoklu instance deployment, TLS altında tarayıcı cookie testi ve frontend logout callback düzeltmesi bu backend testlerinin kapsamı değildir. Unit testte ayrı service instance'larıyla aynı anahtarın doğrulanması gerçek container restart testi sayılmaz. Frontend mevcut regresyonları çalıştırılır; frontend kaynakları değiştirilmez.


ND-017 doğrulama sonuçları (15 Aralık 2026): backend restore ve Release build başarılı, 0 hata/0 uyarı. xUnit **182/182** (161 mevcut + 21 yeni), frontend **402/402** (yeni frontend testi yok), API/PostgreSQL **953/953** (891 mevcut + 62 yeni). Başarısız/atlanan kontrol 0; toplam 1537 otomatik test/kontrol, 83 yeni. Frontend typecheck, lint ve production build başarılı. EF pending model changes yok; migration eklenmedi. Kanıtlar Git dışındaki TestResults/nd017-* ve smoke.json dosyalarındadır; tekrar koşular yeni test sayılmaz.

PostgreSQL sıralama sonuçları: refresh-first 200/204 ve geç yanıtın access/refresh token'ları 401; logout-first 204/401, refresh Set-Cookie yok; iki logout 204/204; iki refresh 200/401, kaybeden Set-Cookie yok. Ayrıca eski refresh + geçerli logout proof + expired access kombinasyonu 204; eski/yeni access ve refresh reddi, ikinci cihaz session'ının korunması doğrulandı. Bu HTTP kontrolleri gerçek tarayıcı cookie sıralaması değildir.

Yalnızca backend Docker imajı build edildi ve --no-deps ile yenilendi; 3/3 servis healthy. Frontend ve PostgreSQL container kimlikleri ve StartedAt değerleri değişmedi. Uzak CI çalıştırılmadı; yeni grup mevcut workflow'a dahil edildi. Yerel SDK/runtime bakımı bu görevde yapılmadı. Git diff whitespace kontrolü geçti; Git'in smoke.mjs için LF/CRLF dönüşüm bildirimi bir test hatası değildir.

## ND-017 — Frontend auth transition regresyonları

`authTransitions.test.ts` mevcut Node test altyapısında çalışır; `npm test` listesine dahil edildiği için mevcut CI komutu yeni testleri de çalıştırır. Yeni bağımlılık ve CI dosyası değişikliği yoktur. **36 yeni + 402 mevcut = 438/438** frontend testi geçti; başarısız/atlanan 0. Eski explicit-login regresyonu merkezi `loginSession` giriş noktasına taşındı, 401 sonrası refresh başlatılmaması beklentisi korundu.

Kontrollü fetch/deferred Promise, gerçek QueryClient/MutationObserver ve Node mock timer kullanılır. Eşzamanlı logout paylaşımı; login/refresh/GET/POST/PUT/DELETE engeli; refresh bekleme; eski kullanıcı/tenant/rol ve aynı kullanıcı generation değişimi; cache koruması; yeni operation'ı koruyan finally; HTTP 401/403/429/500 ve beklenmeyen 200; network/timeout; güvenli retry; 30 saniyelik uyarı sırasında transport sahipliği; bootstrap/login sıralaması; JSON parse sırasında kapsam değişimi ve normal refresh doğrulanır. İstek sayısı, credentials, Authorization yokluğu/kullanımı ve body içerikleri kontrol edilir. ND-016 mutation callback'leri logout generation değişimiyle engellenirken yerel cleanup çalışmaya devam eder.

Üretim main.tsx bağlantıları kaynak üzerinden kontrol edilir; bu kontrol gerçek DOM/router etkileşimi sayılmaz. Gerçek QueryClient cache testleri de tarayıcı cookie sıralamasını doğrulamaz. Rastgele sleep kullanılmaz; timeout testleri mock timer ile ilerletilir. İlk test koşusunda reentrant test aboneliğindeki sorun düzeltildi; son npm test koşusu normal süreç sonlandırmasıyla 438/438 geçti.

Frontend typecheck, ESLint ve production build başarılı. Backend kaynakları değişmeden restore ve Release build başarılı (0 hata/0 uyarı); mevcut xUnit **182/182**, başarısız/atlanan 0. Backend test sayısı artırılmadı. Ayrıntılı çıktılar Git dışındaki `TestResults/nd017-frontend-*`, `nd017-front-backend-*`, `nd017-typecheck.log`, `nd017-lint.log` ve `nd017-build.log` dosyalarındadır.

Frontend Docker build başarılı; yalnızca frontend `--no-deps` ile yenilendi. Docker motoru doğrulama sırasında erişilemez oldu; ilk API girişimleri ECONNREFUSED ile, ilk Docker build girişimi daemon bağlantısında durdu. Kullanıcı Docker Desktop'ı yeniden açtıktan sonra doğrulamalar sürdürüldü. Frontend yenilemesi öncesi/sonrası backend ve PostgreSQL kimlikleri/StartedAt değerleri aynı; üç servis healthy. HTTP sunumu 200, proxy kimliksiz API 401, backend readiness 200. Build sırasında mevcut ESLint 9.39.5 destek süresi ve esbuild 0.28.2 postinstall/allowScripts uyarıları tekrarlandı; bağımlılıklar değiştirilmedi.

Uzak CI, gerçek tarayıcı, ekran okuyucu, çoklu sekme ve Set-Cookie response ordering testi çalıştırılmadı. Manuel kabul listesi `manual-ui-checklist.md` içindeki ND-017 bölümündedir. Network sonucu belirsizken sunucu revocation veya cookie tutarlılığı kesin başarı olarak yorumlanmaz; hiç tamamlanmayan transportta kilit otomatik açılmaz. Sayfa yenileme bu bellek içi koordinasyonun sınırıdır. ND-018 ve ND-019 açık kapsamlar olarak korunur.

Docker erişimi geri geldikten sonraki tam API/PostgreSQL koşusu **953/953** geçti; başarısız/atlanan kontrol yok. HISTORY_DB_CHECKS, TAG_DB_CHECKS, INTERNAL_NOTES_DB_CHECKS, WATCHLIST_DB_CHECKS ve AUTH_DB_CHECKS birlikte 1 olarak çalıştırıldı. Auth grubunda refresh-first/logout-first, paralel logout, tek rotation kazananı ve kaybeden refresh'te Set-Cookie bulunmaması doğrulandı. Mevcut sentetik test kayıtları DB'de bırakıldı; mevcut veriler sıfırlanmadı. Bu frontend aşamasında yeni backend/API testi eklenmedi. Son toplam **182 + 438 + 953 = 1573** otomatik test/kontroldür; tekrar koşuları ve üç HTTP sağlık/proxy kontrolü bu toplama yeniden eklenmedi. Bu sayı benzersiz kapsam veya code coverage yüzdesi değildir.

## ND-025 — Auth lock barrier CI düzeltmesi

CI #36 ([run 49612801891](https://github.com/rabiaakdas/novadesk/actions/runs/49612801891)), `a4a539a` commit'inde `scripts/smoke.mjs` adımında başarısız oldu. Tam log arşivindeki 25 dosya incelendi. Backend 182 ve frontend 402 testleri CI'da geçmiş; smoke içinde 938 PASS satırından sonra ilk `refresh-first` senaryosunun **birinci UPDATE barrier'ı** yaklaşık 20 saniyede timeout vermiştir. Bu uzak koşu yerelde henüz commit edilmemiş ND-017 frontend değişikliklerini içermez.

Doğrulanan kök neden: `async barrier` içindeki döngü gerçekte await içermiyordu; `execFileSync(docker/psql)` Node event loop'unu bloke ediyordu. Fetch'in TCP bağlantı kurma/gönderme ilerlemesi beklerken aynı thread, veritabanında henüz gönderilmemiş isteğin UPDATE'ini arıyordu. Yerelde eski fonksiyon ve gerçek PostgreSQL/API ile soğuk bağlantı testi timeout'u yeniden üretti: bekleme sırasında `setImmediate` ilerlemedi; barrier bırakıldıktan sonra aynı refresh 200 döndü. Test yalnızca yeni sentetik session kullandı ve sonunda onu iptal etti.

CI Ubuntu 26.04 / Node 24.22.3, yerel Windows / Node 24.13.1 kullanıyordu. Hazır keep-alive bağlantısı ve soket zamanlaması eski testin yerelde geçebilmesini açıklıyor; işletim sistemi veya Node sürümüne özgü bir backend hatası saptanmadı. CI'da o andaki socket/pool trace'i ve pg_stat_activity snapshot'ı yoktu; bu alt düzey tetikleyicinin birebir izi yeniden oluşturulmuş değildir. İlk refresh öncesinde ilgili rate-limit penceresindeki auth istek bütçesi 10'dur; 40/dakika politikası değiştirilmedi. Eski hata mesajı HTTP sonucunu kaydetmediği için başarısız CI isteğine sonradan kesin HTTP status atfedilmez.

Düzeltme yalnızca test senkronizasyonundadır: polling `execFile` Promise'ini await eder; timeout 20 saniye olarak kalır. Locker PID'si alınır ve `pg_blocking_pids` üzerinden doğrudan/dolaylı kilit zinciri izlenir. Böylece başka session UPDATE'leri barrier'ı yanlışlıkla karşılayamaz. Request erken biterse status veya network-error durumu hemen raporlanır. Timeout tanılaması senaryo, beklenen sayı, poll sayısı, HTTP durumları, PostgreSQL PID/state/wait/blocker bilgilerini içerir; SQL metni, parametre, token, cookie, parola ve hash içermez. Finally önce kilidi bırakır, ardından başlatılmış HTTP isteklerini toplar; fixture cleanup devam eden işlemlerle yarışmaz.

Mevcut dört sıra ve bütün assertion'lar korunur: refresh-first, logout-first, two-logouts, two-refreshes. AUTH_DB_CHECKS dahil beş zorunlu DB flag'i korunur. Rastgele sleep eklenmedi; mevcut 61 saniyelik rate-limit pencere beklemesi yarış sırasını belirlemek için kullanılmaz. Yeni bağımlılık, backend/frontend iş mantığı değişikliği, Docker rebuild veya migration yoktur.

ND-025 son doğrulama sonuçları (önceki çalışmada tamamlandı; devam oturumunda yeniden çalıştırılmadı): backend xUnit **182/182**, frontend **438/438**, beş DB flag’i etkin tam API/PostgreSQL paketi **953/953** geçti; başarısız veya atlanan kontrol yok. Ayrı soğuk bağlantı tekrarında auth grubu **62/62** geçti; dört concurrency sırası her iki API koşusunda da doğrulandı. Event loop ilerlemesi, erken HTTP 429 tanılaması ve hassas veri içermeyen timeout tanılaması için üç kontrollü probe geçti. Tekrar koşuları yeni veya benzersiz test sayısına eklenmez. Kanıtlar Git dışında tutulan `TestResults/nd025-*` dosyalarındadır. Düzeltme sonrası uzak CI çalıştırılmadı; gerçek tarayıcı Set-Cookie sıralaması bu testlerin kapsamında değildir. Devam oturumunda `git diff --check` başarılıdır.
