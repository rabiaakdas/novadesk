# Manuel arayüz doğrulaması

Durum: Bu liste otomatik olarak tamamlanmış değildir. Önceki Computer Use denemesi Windows'ta mevcut URL güvenle belirlenemediği için güvenlik mekanizması tarafından durduruldu. Bu mekanizmayı aşacak başka bir UI otomasyonu kullanılmadı. HTTP kontrolleri sayfa sunumunu doğrular; React etkileşimini ve görsel yerleşimi doğrulamaz.

Uygulamayı http://localhost:5175 adresinde açın. Hesaplar README'dedir; yalnızca sentetik Development verisi kullanın.

- [ ] Admin ile giriş yapın; dashboard sayımları, firma adı ve yönetim menüsü görünsün. Sayfayı yenileyince oturum devam etsin.
- [ ] Talep listesinde arama, durum/öncelik filtresi, sayfalama ve sonuç bulunamadı görünümünü kontrol edin.
- [ ] Yeni talep oluşturun; detayda açıklama, kategori, öncelik ve geçmiş görünsün. Boş/geçersiz form alanları anlaşılır hata versin.
- [ ] Support Agent ile personel atayın; Open → InProgress → Resolved geçişini yapın. Yorum ve geçmiş ekranda güncellensin.
- [ ] Talep sahibi Customer ile yalnızca kendi taleplerini görün; çözülen talebi yeniden açın. Admin menüleri görünmesin; `/users` için yetkisiz ekranı açılsın.
- [ ] Poyraz hesabıyla Atlas talebinin detay adresini açın; veri gösterilmesin. Oturum değişince önceki firmanın verisi ekranda kalmasın.
- [ ] Admin ile kullanıcı ekleme/düzenleme ve firma ayarlarını kontrol edin; değişiklikleri yalnızca test kayıtlarında yapın. Profil bilgileri doğru görünsün.
- [ ] Güvenli çıkıştan sonra korumalı ekranlar girişe yönlensin; bilinmeyen yol oturum açıkken Not Found ekranını göstersin.
- [ ] Dar ekran ve masaüstünde menü, form ve tabloları kontrol edin. Klavye Tab sırası, görünür focus, loading ve bağlantı hatası durumlarını inceleyin.

Doğrulayan kişi, tarih, tarayıcı/ekran boyutu ve gözlenen sonucu teslim kaydına eklemelidir. Kontrol edilmemiş maddeler başarılı sayılmaz.

## ND-005 — Atama filtresi (manuel kabul bekliyor)

Aşağıdaki UI davranışları otomatik DOM veya tarayıcı testiyle doğrulanmamıştır.

- [ ] Admin ve SupportAgent ile hem Tüm talepler hem Taleplerim ekranında tek atama filtresini görün; seçenekler Tüm atamalar, Atanmamış talepler, Bana atanan talepler ve API'deki personeller olsun.
- [ ] Customer ile her iki liste adresinde atama filtresi görünmesin; Network panelinde liste ekranından /api/agents isteği çıkmasın. Mevcut arama, durum, öncelik ve sayfalama görünümü korunsun.
- [ ] Network panelinde Tüm atamalar için atama parametresi gönderilmediğini, diğer seçimlerde yalnızca assignment veya assignedToUserId gönderildiğini kontrol edin.
- [ ] İkinci sayfadayken atama seçimini değiştirin: sayfa 1'e dönsün; arama, durum ve öncelik seçimi korunsun. Tüm atamalar'a dönmek eski parametreyi kaldırsın.
- [ ] Taleplerim ekranında mine=true korunsun; Bana atanan seçimi yalnızca hem oluşturduğunuz hem size atanan talepleri göstersin.
- [ ] Sonuçsuz bir filtre birleşiminde anlaşılır boş durum mesajını görün; farklı seçimlere geçerken eski filtre sonuçları karışmasın.
- [ ] /api/agents isteğini yavaşlatıp yüklenme mesajını, engelleyip hata ve Tekrar dene düğmesini kontrol edin. Personel yüklenemese de genel atama seçenekleri ve talep listesi çalışsın.
- [ ] Talep detayında atamayı değiştirip listeye dönün: ilgili filtre sonuçları yenilensin. Admin personel yönetimindeki değişikliklerden sonra personel seçenekleri yenilensin.
- [ ] Masaüstü ve dar ekranda filtre yerleşimini, uzun personel adlarını, klavye ile seçim ve görünür focus durumlarını kontrol edin.

Otomatik testler yalnızca rol/görünürlük politikasını, query parametrelerini, Query Key ayrımını, state güncellemesindeki sayfa sıfırlamayı ve TanStack Query prefix invalidation davranışını doğrular; React DOM görünürlüğü ve olay bağlantıları manuel kabul kapsamındadır.

## ND-006 — Ayrıntılı işlem geçmişi

Aşağıdaki maddeler manuel kabul için hazırlanmıştır; otomatik helper testleri DOM, mobil yerleşim veya tarayıcı etkileşimi kanıtı değildir.

- [ ] Başlığı değiştirin: Başlık değiştirildi altında Önceki değer ve Yeni değer ayrı gösterilsin.
- [ ] Önceliği ve durumu değiştirin: mevcut Türkçe etiketler kullanılsın (Düşük/Normal/Yüksek/Acil ve Açık/İşlemde/Çözüldü/Kapalı).
- [ ] Kategoriyi değiştirin: eski ve yeni kategori adı görünsün.
- [ ] Personel atayın, değiştirin ve atamayı kaldırın: null uç Atanmamış, diğer uç gerçek görünen ad olsun. Pasif eski personelin backend tarafından gönderilen adı korunsun.
- [ ] Açıklamayı değiştirin: yalnızca Açıklama güncellendi mesajı görünsün; eski/yeni açıklama içerikleri görünmesin.
- [ ] Aynı istekte birden fazla alanı değiştirin: her biri ayrı history kaydı olsun. Her kayıtta kullanıcı ve tarih görünmeye devam etsin.
- [ ] Migration öncesi kayıtları açın: mevcut Detail korunsun, eski StatusChanged metinleri Türkçeleşsin. Created ve Commented metinleri değişmesin.
- [ ] Kontrollü response fixture ile bilinmeyen Action/Field/enum ve eksik değerleri deneyin: Detail fallback kullanılsın; eksik atama değeri Atanmamış olarak tahmin edilmesin. Detail da null/eksikse açıklayıcı fallback gösterilsin.
- [ ] Uzun başlık/personel/kategori metinlerini masaüstünde ve 320–375 px genişlikte kontrol edin: yatay taşma olmasın; dar ekranda değerler alt alta gelsin.
- [ ] Özel karakter ve HTML benzeri metinlerin düz metin olduğunu kontrol edin; HTML çalıştırılmasın.
- [ ] Önceki/Yeni etiketleri renk olmadan da değişikliği açıklasın; klavye ve ekran okuyucu ile başlık/değer sırası anlaşılır olsun.
- [ ] Kontrollü boş history response'unda Bu talep için henüz işlem geçmişi bulunmuyor mesajı görünsün. Mevcut kayıtları bu kontrol için silmeyin.

Yeni nullable alanlar istemcide optional olarak modellenir. Geçerli Action/Field eşleşmeleri history.ts içinde işlenir; tüm kullanıcı metinleri JSX text node olarak gösterilir. Açıklama alanının değerleri gösterime aktarılmaz. Bilinmeyen değerlerde orijinal Detail ve ND-002 durum çevirisi korunur.

## ND-007 — Ticket Tagging frontend kabulü

Bu liste manuel kabul içindir; helper testleri React DOM, ağ paneli, focus veya responsive görünümün doğrulandığı anlamına gelmez.

- [ ] Admin ile Etiketler menüsünü ve /tags ekranını açın. SupportAgent/Customer menüyü görmesin; doğrudan /tags erişimi mevcut Unauthorized ekranına yönlensin.
- [ ] Admin yeni etiket oluştursun, adını düzenlesin ve kullanılmayan etiketi onay vererek silsin. Silme onayını iptal etmek istek göndermesin. Boş/yalnızca boşluk adı engellensin; 64 karakter sınırı uygulansın.
- [ ] Duplicate ad ve kullanımda olan etiketi silme hataları Türkçe gösterilsin; başarısız silmede kayıt listede kalsın. Başarı bildirimi, loading, boş katalog, ağ hatası ve tekrar dene davranışlarını kontrol edin.
- [ ] Liste ve detayda etiketler gösterilsin. Detay etiketleri response kökündeki tags alanından gelsin; etiketsiz talep Etiket yok göstersin.
- [ ] Customer yalnızca erişebildiği talebin etiketlerini görsün. Düzenleme/filtre görünmesin; Network panelinde GET /api/tags veya tagId parametresi oluşmasın. Closed talepler Admin/SupportAgent için de salt okunur olsun.
- [ ] Admin/SupportAgent talep etiketlerini düzenlerken mevcut seçimler işaretli olsun. Ekleyin, kaldırın, tamamını temizleyin ve iptal edin. İptal sunucuya yazmasın; sırası değişen aynı küme veya değişmeyen seçim Kaydet isteği üretmesin.
- [ ] 20 etiket seçildiğinde yeni seçenekler devre dışı kalsın; mevcut seçimi kaldırmak mümkün olsun. Kaydetme sırasında çift tıklama/Enter tekrar istek üretmesin.
- [ ] İki oturumla aynı talebi açın. Birinde değişiklik yapıp diğerinde eski etiket taslağını gönderin: 409 mesajı ve refetch görülsün, taslak otomatik tekrar gönderilmesin. Güncel seçimlerle yeniden başla ile güncel etiketler/sürüm alınsın; kullanıcı yeniden seçip kaydetsin. Refetch sırasında bu düğme devre dışı olsun.
- [ ] Taslak açıkken başka mutation veya arka plan refetch version'ı değiştirirse eski taslağın gönderimi engellensin. Talep kapatılırsa etiket düzenleme kaybolsun.
- [ ] Tüm talepler/Taleplerim ekranlarında etiket filtresini arama, durum, öncelik ve bütün atama seçenekleriyle birleştirin. Seçim değişince sayfa 1 olsun; temizleyince tagId query parametresi kalksın. mine anlamı değişmesin.
- [ ] Seçili filtre etiketi başka oturumda silindikten sonra katalog yenilensin (ör. pencereye yeniden odaklanarak); artık bulunmayan filtre temizlensin ve sayfa 1'e dönsün. Katalog yükleme hatasında seçim sessizce kaybolmasın; tekrar dene/filtreyi temizle kullanılabilsin.
- [ ] Etiket adını değiştirip liste, dashboard son talepler ve detay ekranlarını kontrol edin: güncel ad gelsin. Etiket kümesi kaydından sonra history, liste ve detay yenilensin. Logout/login ile önceki tenant kataloğu kalmasın.
- [ ] TagAdded/TagRemoved geçmişleri Etiket eklendi./Etiket kaldırıldı. başlıklarıyla, uygun uçta Yok gösterilsin. Eski snapshot adı katalogdaki yeni adla değiştirilmesin. ND-002/ND-006 kayıtları bozulmasın.
- [ ] Uzun ve HTML benzeri adlar düz metin olarak gösterilsin. Masaüstü ve 320–375 px mobil görünümde chip, seçim kutuları ve yönetim düğmeleri taşmasın.
- [ ] Tab/Shift+Tab ve Space ile seçim, görünür focus, label'lar, form başlangıcındaki focus, onay diyaloğundan dönüş ve ekran okuyucu geri bildirimlerini kontrol edin.

Uygulama notu: katalog Query Key'i ['tags']; yönetim mutations sonrası katalog, ['ticket'], ['tickets'] ve ['dashboard'] invalidation yapılır. Talep etiket güncellemesi aynı talep/detail ve liste prefix'lerini yeniler. Customer ve Closed detayda katalog sorgusu disabled'dır. 409 HTTP kodunu ayırt etmek için ApiError mevcut Error mesajını koruyarak status taşır. Kullanıcı taslağı başlangıç version'ına bağlıdır; refetch yeni version'ı taslağa sessizce aktarmaz. Başarısız silmelerde optimistic kaldırma uygulanmaz.

## ND-009 — İşlem geçmişi filtreleme (manuel; henüz uygulanmadı)

Bu liste geliştiricinin tarayıcıda çalıştırması içindir. Otomatik yardımcı fonksiyon testleri DOM, klavye, görsel yerleşim veya gerçek kullanıcı etkileşimini doğrulamaz.

1. Customer ile kendi talebini, SupportAgent ve Admin ile erişilebilir bir talebi açın. İşlem geçmişi ve seçeneklerin ayrı endpoint'lerden geldiğini Network panelinde doğrulayın; `/users` üzerinden geçmiş filtresi seçenekleri alınmamalı.
2. 20'den fazla kaydı olan talepte ilk sayfada en fazla 20 kayıt, backend totalCount ve sayfa bilgisi görünsün. Önceki ilk sayfada, Sonraki son sayfada devre dışı olsun. Sıra backend yanıtıyla aynı kalsın.
3. İşlem türü, alan ve işlem sahibini ayrı ayrı seçin. Filtrele'ye basmadan sonuçlar veya mevcut sayfa değişmesin. Uygulayınca sayfa 1'e dönsün, API'ye orijinal Action/Field ve kullanıcı GUID'si gitsin.
4. Birden fazla filtre ve tarih aralığını birlikte uygulayın. Sonuçlar AND koşuluna uygun olsun. Seçenek listeleri sayfadan veya filtrelenmiş sonuçlardan daralmasın.
5. Filtreleri Temizle bütün form alanlarını boşaltsın, ilk sayfaya dönsün ve istekte boş filtre parametreleri bulunmasın.
6. Başlangıç ve bitiş için aynı günü seçin: kabul edilsin. Yalnızca başlangıç ve yalnızca bitiş seçimini deneyin. Başlangıç bitişten sonraysa Türkçe hata görünsün; uygulanmış sonuçlar korunmalı.
7. Cihaz saat dilimini dikkate alarak gönderilen from/to değerlerini inceleyin. Başlangıç yerel gün başı, bitiş sonraki yerel gün başı olsun. Ay/yıl geçişi ve destekleyen tarayıcı emülasyonunda yaz/kış saati günü kontrol edilsin.
8. Pasif personelin geçmişi bulunan talepte görüntüleme adı seçeneklerde bulunsun; seçilince actorId ile filtrelensin. Seçeneklerde ilgisiz firma kullanıcıları görünmesin.
9. Bir talepte filtreleyip ikinci talebe gidin. Form ve sayfa yeni talepte varsayılana dönsün; önceki talebin kayıtları görünmesin.
10. Eski nullable ve StatusChanged kayıtları, Created/Commented, ayrıntılı Title/Priority/Category/Description/Status/Assignment ve TagAdded/TagRemoved kayıtlarını kontrol edin. Aktör, zaman, alan ve uygun eski/yeni değerler korunsun; açıklama metni geçmişe eklenmesin.
11. Boş geçmişi olan talepte genel empty state, sonuç vermeyen filtrede filtreye özel empty state görünsün. Toplam sayfa sayısı sıfır gösterilmesin.
12. Network throttling ile ilk yükleme ve arka planda yenileme durumlarını ayırt edin. Geçmiş endpoint'ini geçici engelleyin: hata ve Geçmişi tekrar yükle çalışsın. Seçenek endpoint'ini ayrı engelleyin: seçenek hatası ve ayrı yeniden deneme görünsün; geçmiş sonuçları okunabilsin.
13. Talep düzenleme, durum geçişi, personel atama, yorum ve etiket ekleme/kaldırma işlemlerini ayrı ayrı yapın. Geçmiş listesi ve seçenekler yenilensin; mevcut detay/liste/dashboard davranışları korunsun. Aktif filtreye uymayan yeni kayıt görünmemesi beklenir.
14. Açık sekmede veri değişimiyle mevcut sayfa sınır dışına çıktığında uyarı ve İlk sayfaya dön düğmesini kontrol edin. Bu senaryo için production verisini silmeyin; kontrollü test yanıtı kullanın.
15. Customer başka müşterinin/yabancı firmanın talebine erişmeye çalıştığında mevcut erişim hatası korunsun. Oturum değiştirince önceki hesabın cache verileri görünmesin.
16. Dar mobil genişlikte filtreler ve uzun kullanıcı/alan adları taşmasın. Klavye ile tüm alanlara, Filtrele/Temizle/yeniden deneme/sayfalama düğmelerine erişin; label, focus, hata ve loading bildirimlerini kontrol edin. Ekran okuyucu doğrulaması ayrıca gereklidir.

Sınır: mevcut detay endpoint'i eski history dizisini göndermeye devam eder. Ekran bu diziyi filtreleme/sayfalama için kullanmaz; toplam transfer tamamen optimize edilmiş değildir. Count ile sayfa sorgusu aynı DB snapshot'ını paylaşmadığından eşzamanlı eklemelerde toplam veya sayfa içeriği değişebilir.

## ND-011 — Optimize detay isteği (manuel kontrol listesi)

Bu senaryolar tarayıcıda henüz uygulanmadı; Node testleri ve HTTP kontrolleri görsel/DOM doğrulaması değildir.

1. Customer, SupportAgent ve Admin ile erişilebilir talebi açın. Network panelinde detay GET isteği `includeHistory=false` taşımalı; yanıt `history: []` içermelidir.
2. Geçmişin ayrı `/history` isteğinden, seçeneklerin `/history/filter-options` isteğinden geldiğini doğrulayın. Boş detay history dizisi ekranda geçmişi kaybettirmemeli.
3. İşlem/alan/aktör/tarih filtrelerini ve önceki/sonraki sayfayı kullanın. Sonuç, toplam ve filtre temizleme davranışı korunmalı.
4. Talep açıklaması, yorumlar, etiketler, atanan kişi ve durum bilgilerini karşılaştırın; mevcut düzen değişmemeli.
5. İzin verilen düzenleme, durum, atama, yorum ve etiket işlemlerini uygulayın. Detay, geçmiş ve seçenekler yenilenmeli; aktif filtreye uymayan yeni kayıt görünmeyebilir.
6. Başka talebe geçin ve oturum değiştirin; önceki talebin/hesabın cache sonuçları karışmamalı. Customer başka müşterinin talebine erişememeli.
7. Geçmişsiz talep ile geçmişi olup filtre sonucu boş olan talebi ayrı kontrol edin; uygulama çökmemeli. API hatası ve yeniden deneme görünümü korunmalı.

Bu frontend aşamasında tasarım, yetki kuralları veya response tipi değiştirilmedi. Tam geçmiş isteyen gelecekteki tüketiciler optimize ekranın sorgu factory'sini kullanmak yerine ayrı sözleşme/anahtar seçmelidir.

## ND-012 — Özel Notlar (manuel, henüz uygulanmadı)

Aşağıdaki kontroller gerçek tarayıcıda uygulanmalıdır; otomatik/HTTP testleri bu etkileşimleri doğrulamış sayılmaz.

1. **Admin:** Açık talepte normal yorumlardan ayrı Özel Notlar paneli, gizlilik açıklaması, yazar/tarih ve toplam sayı görünür. Yeni not ekleyin; yalnızca özel not listesi yenilensin.
2. **SupportAgent:** Aynı talepte Admin notunu okuyun ve yeni not ekleyin. Backend sıralaması korunmalı, her iki personelin notları görünmeli.
3. **Customer:** Kendi talebinde panel, özel not sayısı ve içerik görünmemeli. Network sekmesinde internal-notes GET veya POST isteği oluşmamalı. Normal yorumlar ve geçmiş çalışmalı.
4. **Form sınırları:** Boş/boşluk metin gönderilememeli; sayaç doğru olmalı; 4000 karakter kabul edilmeli ve daha fazlası yazılamamalı. Baş/son boşlukları olan metin temizlenerek kaydedilmeli.
5. **Güvenli metin:** Sentetik HTML benzeri içerik düz metin gösterilmeli; satır sonları korunmalı. Uzun kelime/ad mobil ekranda taşmamalı.
6. **Sayfalama:** 20'den fazla not bulunan talepte önceki/sonraki düğmeleri, sınırlar ve toplam doğru olmalı. İkinci sayfadan not ekleyince ilk sayfa ve yeni not görünmeli; form temizlenmeli.
7. **Tekrarlı gönderim:** Network yavaşlatılmışken hızlı çift tıklama/Enter yalnızca bir POST oluşturmalı. Kaydetme sırasında textarea ve gönder düğmesi devre dışı olmalı.
8. **Başarısız gönderim:** Çevrimdışı veya 400 hata durumunda yazılan metin korunmalı ve Türkçe hata görünmeli. Yeniden deneme ile başarı sonrasında hata kalkmalı.
9. **Kapalı talep:** Önceki notlar ve sayfalama görünür, oluşturma formu yoktur. Diğer oturum talebi form açıkken kapatırsa POST 400 mesajı gösterilmeli; içerik korunmalı, not eklenmemeli.
10. **Liste durumları:** İlk yükleme, yeniden getirme, boş liste, hata ve tekrar deneme ayrı anlaşılır durumlar sunmalı. 401 oturum kaybında giriş akışına dönülmeli; 403/404 mevcut hata mekanizmasıyla gösterilmeli.
11. **Oturum izolasyonu:** Personel oturumunu kapatıp Customer veya başka tenant/personelle giriş yapın. Önceki özel notlar/taslak görünmemeli; logout sonrası Query cache temizlenmeli. Talep değişiminde sayfa ve taslak sıfırlanmalı.
12. **Regresyon:** Yorum ekleme, geçmiş filtreleme/sayfalama, etiket yönetimi, atama ve durum güncelleme mevcut davranışlarını korumalı.
13. **Erişilebilirlik:** Klavyeyle textarea, gönderme, yeniden deneme ve sayfalama kullanılabilmeli; label ve sayaç ilişkilendirilmeli. Dar ekran, focus ve ekran okuyucu geri bildirimleri ayrıca incelenmeli.

## ND-013 — Takip listesi (manuel, henüz uygulanmadı)

1. Admin ve SupportAgent menüsünde **Takip Ettiklerim** görünür; /watched-tickets açılır. SupportAgent users/settings/tags yönetim route'larına erişemez.
2. Customer menüsünde takip bağlantısı ve detayda takip durumu/butonu yoktur. Doğrudan /watched-tickets yetkisiz sayfasına gider; Network'te watch veya watched=true isteği oluşmaz. Oturumsuz URL login'e gider.
3. Detay GET/watch yüklenirken yanlış Takip et düğmesi görünmez. GET hata/çevrimdışı durumda false varsayılmaz; tekrar deneme sunulur.
4. Admin ve SupportAgent açık, kapalı, atanmamış ve başka personele atanmış taleplerde takip et/bırak yapabilir. PUT ve DELETE body/Version içermez.
5. Network yavaşlatılarak hızlı çift tıklama ve Enter denenir: mutation bitmeden ikinci istek gönderilmemeli. Düğme pending sırasında devre dışıdır.
6. Başarısız veya belirsiz ağ yanıtında hata görünür; sunucudaki durum GET ile yeniden kontrol edilir. Yanıt başarısızken takip edilmiyor varsayılmaz.
7. Takip listesinde arama, durum, öncelik, atama ve etiket kombinasyonları çalışır. Filtre değişince sayfa 1 olur; normal Tüm talepler/Taleplerim isteklerine watched eklenmez.
8. Sayfalama, toplam ve sınır düğmeleri doğru çalışır. Son sayfadaki son takip başka sekmeden kaldırılıp liste yenilendiğinde son geçerli sayfaya dönülür.
9. Boş listede Türkçe açıklama; yüklemede loading, hatada retry görünür. Mobilde filtreler ve detay takip kontrolü taşmaz.
10. Admin'in bir talebi bırakması SupportAgent'ın aynı talebi takip etmesini değiştirmez. Kullanıcı/tenant değişiminde önceki takip bilgisi görünmez.
11. Devam eden watch GET/PUT sırasında logout ve başka kullanıcıyla login denenir. Eski yanıt/callback yeni kullanıcının durumunu veya cache'ini değiştirmez. Aynı kullanıcıyla yeniden login de eski isteği geçersiz kılar.
12. Süresi dolmuş token aynı oturumda refresh edilip watch işlemi tamamlanabilir. Eski refresh sürerken başka login yapılırsa eski refresh yeni oturumu geri almamalıdır.
13. Takip mutation'ı yalnızca ilgili watch ve kişisel takip listelerini yeniler; Network'te gereksiz history/comments/internal-notes/dashboard sorguları tetiklenmez. Normal talep/etiket güncellemeleri takip listesindeki bilgileri yenilemeye devam eder.
14. Klavye/focus, aria-pressed ve hata/status duyuruları kontrol edilir. Yorum, geçmiş, etiket, özel not, atama ve durum güncelleme regresyonları korunmalıdır. Ekran okuyucu ve gerçek DOM kontrolleri kullanıcı tarafından uygulanmalıdır.


## ND-016 — Mutation callback ve cache izolasyonu

Bu liste ND-016 geliştirme koşusunda gerçek tarayıcıda uygulanmadı.

1. Network geciktirmesiyle talep oluşturma/düzenleme/yorum işlemini başlatın; logout ve farklı kullanıcı/tenant ile login sonrasında eski işlem yönlendirme, form temizleme veya mesaj üretmemeli.
2. Aynı kullanıcıyla logout/login yapın; eski mutation success/error ve taslakları yeni oturuma taşınmamalı. Rol değişimi de eski bileşen durumunu temizlemeli.
3. Etiket oluşturma/düzenleme ve talep etiket kaydını geciktirin; oturum değişince eski sonuç yeni tags/ticket cache'ini yenilememeli. Geçerli oturumdaki 409 güncel talebi getirmeli, seçimleri otomatik üzerine yazmamalı.
4. Kullanıcı/firma yönetimi ve parola değişiminde başarılı/hatalı sonuçları deneyin; geçerli oturumdaki mesajlar ve invalidation korunmalı, eski oturumun mesajı görünmemeli.
5. Özel not ve takip işlemlerinde hızlı çift gönderim, hata ve yeniden denemeyi deneyin. Eski işlem tamamlandığında yeni pending işlemin düğmesi erken etkinleşmemeli.
6. Takip işlemi yalnızca ilgili watch/list sorgularını; özel not işlemi yalnızca ilgili not listelerini yenilemeli. Customer kontrolleri değişmemeli.
7. Aynı oturumdaki normal access token refresh sırasında mutation tamamlanmalı. Network'te retry başlangıç isteğinin body ve kaynağını korumalı.
8. Oturum değişimi sonrası yeni işlemler normal çalışmalı; eski talebe ait callback yeni talebin formunu etkilememeli. Sunucuya ulaşan önceki yazmanın geri alınmadığını dikkate alın.

## ND-017 — Auth transition koordinasyonu

Bu liste frontend geliştirme sırasında gerçek tarayıcıda uygulanmadı; otomatik deferred-fetch testleri DOM veya Set-Cookie testinin yerine geçmez.

1. Admin, SupportAgent ve Customer ile login/logout yapın. Çıkış POST'u `credentials: include` ile 204 dönmeli; login'e yönlendirme ve cache temizliği gerçekleşmeli. Hızlı çift tıklama tek logout isteği üretmeli; buton beklerken disabled/aria-busy olmalı.
2. Refresh isteğini geciktirin, ardından logout başlatın. Refresh tamamlanana kadar logout gönderilmemeli; eski refresh kullanıcıyı geri getirmemeli. Bu sırada yeni korumalı istek/login/refresh başlamamalı.
3. Aynı kullanıcıyla ve farklı kullanıcı/tenant ile yeniden login yapın. Önceki özel notlar, takip listesi, form, başarı/hata mesajları ve mutation sonuçları taşınmamalı. Devam eden sunucu yazmasının geri alınmadığını dikkate alın.
4. Logout için 401, 403, 429 ve 500 yanıtlarını ayrı ayrı deneyin. Başarı veya kesin iptal mesajı olmamalı; gerekçe ve yeniden deneme görünmeli. 429 için bekleyip yeniden deneyin; geçerli 204 sonrası normal login mümkün olmalı.
5. Ağ hatası/timeout deneyin. Korumalı işlemler/login engellenmeli. Transport bitmişse logout retry kullanılmalı; 30 saniyeyi aşan fakat bitmemiş transportta uyarı ve kilit korunmalı. Kalıcı 401/403 yönetici desteği gerektirir.
6. Gecikmiş logout veya mutation callback'ini yeni oturum sonrasında gözlemleyin. Yeni cache, navigation ve mesajlar eski callback tarafından değişmemeli. Oturum geçişini üretim koordinatörünü atlayarak tetikleyen kontrollü senaryoları ayrıca değerlendirin.
7. Normal token yenilemesi, yorum/etiket/özel not/takip mutation'ları ve rol/tenant sınırları çalışmaya devam etmeli. Klavye, mobil görünüm, hata duyuruları ve focus davranışını kontrol edin.
8. DevTools üzerinden HttpOnly/SameSite/Path ve gerçek cookie response ordering'i ayrıca inceleyin; cookie değerlerini rapora/loga koymayın. Çoklu sekme, sayfa yenileme ve belirsiz ağ sıralamasını bu sürümle tamamen çözülmüş saymayın.
