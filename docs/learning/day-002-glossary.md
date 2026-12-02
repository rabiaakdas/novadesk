# İş günü 002 — Teknik öğrenme sözlüğü

Bu sözlük 2 Aralık 2026 görevlerine, incelenen kaynak koda ve [günlük rapordaki](../workdays/day-002.md) kanıtlara dayanır. Erişilemeyen ONB-005 cevapları veya tüm konuşmalar incelenmiş gibi sunulmaz. Bir terimin burada bulunması bağımsız uygulama ustalığı kazanıldığını göstermez.

**Tekrar:** aynı terim [birinci gün sözlüğünde](day-001-glossary.md) yer alır; bugün yeniden kullanılmış veya kapsam ayrımı yapılmıştır. **Yeni odak:** ikinci gün için ayrı başlık olarak açılmıştır; ilişkili fikir daha önce ele alınmış olabilir. CD gibi yalnızca sınırını açıklamak için bulunan terimler uygulandı/kuruldu sayılmaz.

## 1. Problem analizi ve debugging

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Bug Investigation | Hata araştırması | Gözlenen davranışın kaynağını kanıtlarla arama. | ND-001 menüsü ve ND-002 history gösterimi incelendi. | Tekrar |
| Debugging | Hata ayıklama | Sorunun oluştuğu yolu izleyip nedenini daraltma. | Backend kayıt metni ile frontend render noktası karşılaştırıldı; debugger breakpoint kullanıldığı iddia edilmez. | Tekrar |
| Root Cause | Kök neden | Belirtiyi doğuran asıl davranış. | İngilizce history detail alanının doğrudan gösterilmesi. | Yeni odak |
| Reproduction | Yeniden üretme | Aynı girdilerle problemi gözlenebilir hale getirme. | Customer menüsündeki tekrar ve durum geçişi metni. | Yeni odak |
| Expected / Actual Behavior | Beklenen / gerçekleşen davranış | Gereksinim ile gözlemi karşılaştırma. | Türkçe arayüzde İngilizce durum görünmesi. | Yeni odak |
| Fallback | Güvenli geri dönüş | Girdi tanınmadığında kontrollü eski davranışı koruma. | Hatalı history metni değiştirilmeden döner. | Yeni odak |
| Transient Failure | Geçici başarısızlık | Aynı kodla tekrarlandığında kaybolabilen ortam sorunu. | ND-003 aynı commit ile yeniden çalıştırmada geçti. | Yeni odak |

## 2. Yazılım geliştirme süreçleri

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Daily Stand-up | Günlük kısa ekip toplantısı | İlerleme, engeller ve sıradaki işi paylaşma. | İkinci gün faaliyeti olarak bildirildi; birebir tutanak yok. | Tekrar |
| Backlog | İş listesi | İzlenen ürün problemleri ve geliştirmeler. | ND-001–ND-005 maddeleri. | Tekrar |
| Requirement | Gereksinim | Ürünün sağlaması istenen davranış. | Customer atama filtresi kullanamaz. | Tekrar |
| Acceptance Criteria | Kabul kriterleri | Tamamlanmayı gözlenebilir koşullarla tarif etme. | Geçersiz parametrede 400, geçerli Customer filtresinde 403. | Tekrar |
| Scope | İş kapsamı | Göreve dahil ve hariç değişiklik sınırı. | Backend ve frontend aşamaları ayrı yürütüldü. | Yeni odak |
| Definition of Done | Tamamlanma ölçütleri | İşin teslim edilebilirliğini değerlendirme koşulları. | Test, build, diff ve manuel kabulün ayrı raporlanması. | Tekrar |
| AI-assisted Development | Yapay zekâ destekli geliştirme | Kod ve incelemede yapay zekâ desteği kullanma. | Kod uygulamaları Codex ile yapıldı; bağımsız beceriyle karıştırılmadı. | Yeni odak |

## 3. Git ve GitHub

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Working Tree | Çalışma ağacı | Diskteki commit edilmemiş değişiklikler. | Teslim öncesi git status ile incelendi. | Tekrar |
| Branch | Dal | İşleri ayrı geliştirme çizgilerinde tutma. | feature/nd-005-ticket-assignment-filters. | Tekrar |
| Commit | Değişiklik kaydı | İlgili dosya değişikliklerini geçmişte tek kayıt yapma. | 617f05c backend, adee7d3 frontend. | Tekrar |
| Commit Hash | Commit kimliği | Belirli geçmiş kaydını tanımlayan özet. | PR ve CI aynı commit üzerinden karşılaştırıldı. | Tekrar |
| Conventional Commits | Standart commit mesajları | Amaç türünü mesaj başında belirtme. | fix(frontend), chore(ci), feat(api). | Tekrar |
| Remote | Uzak repository | Yerel Git'in ilişkilendirildiği uzak adres. | origin üzerindeki novadesk repository'si. | Tekrar |
| Push | Uzağa gönderme | Yerel commit'leri uzak repository'ye iletme. | Gün içi PR branch'leri; gün sonu belgeleri push edilmedi. | Tekrar |
| Pull Request | Değişiklik önerisi | Bir branch'in hedef branch'e alınmasını incelemeye açma. | GitHub PR #1–#4. | Tekrar |
| Merge Commit | Birleştirme commit'i | İki geliştirme çizgisini birleştiren kayıt. | 039dc43, PR #4 birleşmesini kaydeder. | Yeni odak |
| Git Diff | Değişiklik karşılaştırması | Dosyalar arasındaki ekleme ve çıkarmaları gösterme. | İlgisiz kod değişikliği ve whitespace kontrolü. | Yeni odak |
| Head / Base Branch | Kaynak / hedef dal | PR'ın geldiği ve birleşeceği branch. | Feature branch → main. | Yeni odak |

## 4. CI/CD ve DevOps

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| CI | Sürekli entegrasyon | Değişikliklerin otomatik kontrollerden geçirilmesi. | PR ve main push tetikleyicilerinde NovaDesk CI. | Tekrar |
| Workflow | İş akışı | Otomasyonun tetikleyici, job ve step tanımı. | .github/workflows/ci.yml. | Yeni odak |
| Runner | Çalıştırma ortamı | CI adımlarını yürüten makine/ajan. | GitHub-hosted ubuntu-latest. | Yeni odak |
| Job / Step | İş / adım | Workflow içindeki yürütme birimleri. | verify job'ında restore, test ve Docker adımları. | Yeni odak |
| Re-run | Yeniden çalıştırma | Aynı workflow'u tekrar deneme. | ND-003 ikinci deneme başarılı. | Yeni odak |
| Run Attempt | Çalıştırma denemesi | Tek CI run'ının numaralanmış denemeleri. | 46674460423 için attempt 1 ve 2. | Yeni odak |
| Timeout | Zaman aşımı | İşlemin izin verilen sürede yanıt alamaması. | ND-003 bağlantı sorunu olarak bildirildi; ayrıntılı log yeniden incelenmedi. | Yeni odak |
| Artifact | Çalıştırma çıktısı | CI sonrası saklanan dosyalar. | TestResults dizini test-results adıyla yüklenir. | Tekrar |
| Docker Image | Container imajı | Uygulama ve bağımlılıkların paketlenmiş hali. | Backend ve frontend ayrı build edilir. | Tekrar |
| Container | Çalışan izole süreç ortamı | İmajın çalışan örneği. | Frontend aşamasında yalnızca frontend yeniden oluşturuldu. | Tekrar |
| Named Volume | Adlandırılmış kalıcı disk alanı | Container ömründen bağımsız veri saklama. | PostgreSQL verisi silinmedi. | Tekrar |
| Health Check | Sağlık kontrolü | Servisin yanıt verebildiğini sınama. | Compose healthy durumu; görsel UI testi değildir. | Tekrar |
| CD | Sürekli teslim/dağıtım | Doğrulanan ürünün teslim veya dağıtımını otomatikleştirme. | Tekrar edilen ayrım: CI içinde geçici Compose çalışması production CD kurulduğu anlamına gelmez. | Tekrar |

## 5. Bağımlılık ve sürüm yönetimi

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Dependency | Bağımlılık | Başka paket veya araçtan alınan yetenek. | Dört GitHub Action sürümü güncellendi. | Tekrar |
| Release Notes | Sürüm notları | Sürümle gelen değişikliklerin resmî açıklaması. | ND-004 seçimleri resmî GitHub release kayıtlarına dayandı. | Yeni odak |
| Stable Release | Kararlı sürüm | Ön sürüm olarak işaretlenmemiş yayımlanmış sürüm. | checkout 7.0.1 ve diğer seçilen action etiketleri. | Yeni odak |
| Breaking Change | Uyumluluğu bozabilen değişiklik | Mevcut kullanımın uyarlanmasını gerektirebilen değişiklik. | Runner minimumu, checkout PR kısıtları, setup-node auth/cache notları. | Yeni odak |
| Runtime | Çalışma zamanı | Programın yürütüldüğü ortam. | Action node24 runtime'ı, projeye kurulan Node sürümünden ayrı kavramdır. | Tekrar |
| SDK | Geliştirme araç seti | Derleme ve geliştirme için araçlar. | dotnet-version 10.0.x korundu. | Tekrar |
| Version Pinning | Sürüm sabitleme | Bir bağımlılığı belirli sürüm referansına bağlama. | Action'lar tam sürüm etiketine alındı; etiket kullanımı commit SHA sabitlemesi değildir. | Yeni odak |
| Deprecation | Kullanımdan kaldırılma süreci | Eski bir sürümün kullanımının bırakılmasının istenmesi. | Eski Actions runtime uyarısının kaynağı güncellendi. | Yeni odak |
| Lockfile | Bağımlılık kilit dosyası | Çözümlenen paket sürümlerini kaydetme. | npm ci ve cache için package-lock.json korundu. | Tekrar |

## 6. Backend ve API geliştirme

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Endpoint | API erişim noktası | Belirli yol ve HTTP metodundaki işlem. | GET /api/tickets. | Tekrar |
| API Contract | API sözleşmesi | Parametre, yanıt ve hata davranışlarının anlaşması. | assignment ve assignedToUserId seçenekleri. | Yeni odak |
| Query String | URL sorgu parametreleri | GET isteğinin filtre değerlerini taşıyan bölüm. | assignment=assignedToMe. | Tekrar |
| Model Binding | İstek verisini tipe bağlama | HTTP alanlarını endpoint parametrelerine dönüştürme. | Opsiyonel string atama parametreleri. | Tekrar |
| Validation | Girdi doğrulaması | İzin verilen biçim ve değerleri denetleme. | Boş/yanlış değer ve çelişkili filtre için 400. | Tekrar |
| GUID / Guid.Empty | Benzersiz kimlik / sıfır kimlik | Kimlik biçimi ile tüm bitleri sıfır özel değerin ayrımı. | Guid.TryParse ve Guid.Empty kontrolü. | Yeni odak |
| Mutually Exclusive Parameters | Birlikte kullanılamayan parametreler | Aynı istekte alternatif seçeneklerin çakışması. | assignment ile assignedToUserId birlikte 400. | Yeni odak |
| Pagination | Sayfalama | Sonuç kümesini parçalar halinde sunma. | page, pageSize, total. | Tekrar |
| 400 Bad Request | Geçersiz istek | İstek biçimi veya parametresi geçersizdir. | Bilinmeyen assignment değeri. | Tekrar |
| 403 Forbidden | Yetki reddi | Kimliği bilinen kullanıcıya işlem izni verilmez. | Geçerli atama filtresi gönderen Customer. | Tekrar |
| OpenAPI | API tanım standardı | Endpoint sözleşmesini makinece okunur anlatma. | İki yeni query parametresi şemada doğrulandı. | Tekrar |

## 7. EF Core ve dinamik sorgular

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| IQueryable | Oluşturulabilir sorgu | Veritabanı sağlayıcısının çevireceği sorgu ifadesi. | Filtreler ToListAsync öncesinde eklenir. | Tekrar |
| LINQ | Dil içi sorgu ifadeleri | C# ile sorgu koşulları kurma. | AssignedToUserId üzerinde Where. | Tekrar |
| Query Composition | Sorgu birleştirme | Koşulları adım adım tek sorguya ekleme. | Atama, search, status, priority ve category birlikte. | Yeni odak |
| Deferred Execution | Ertelenmiş yürütme | Sorguyu oluştururken değil sonuç istenirken çalıştırma. | Where zinciri sonrası CountAsync ve ToListAsync. | Yeni odak |
| Server-side Filtering | Sunucuda filtreleme | Sonuçları istemciye taşımadan veri kaynağında eleme. | PostgreSQL'e çevrilen atama koşulu. | Yeni odak |
| AsNoTracking | Takipsiz okuma | Salt okunan entity'leri değişiklik takibine almama. | Talep liste sorgusu. | Tekrar |
| CountAsync | Asenkron sayım | Filtrelenmiş kayıt sayısını asenkron isteme. | total, atama koşullarından sonra hesaplanır. | Yeni odak |
| Skip / Take | Atla / al | Sıralı sonuçtan sayfa aralığını seçme. | Skip((page-1)*pageSize), Take(pageSize). | Yeni odak |
| Deterministic Ordering | Belirli sıralama | Eşit alanlarda da sıralamayı tanımlama. | UpdatedAt azalan, Id artan. | Yeni odak |
| Migration | Şema değişikliği kaydı | Veritabanı model değişimini sürümleme. | ND-005 şema değiştirmedi; pending-model-changes kontrolü geçti. | Tekrar |

## 8. Authentication ve Authorization

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Authentication | Kimlik doğrulama | İsteğin hangi kullanıcıdan geldiğini doğrulama. | Mevcut JWT oturumu korundu; yeniden geliştirilmedi. | Tekrar |
| Authorization | Yetkilendirme | Kullanıcının işlemi yapabilmesini değerlendirme. | Atama filtresi için personel rolü kontrolü. | Tekrar |
| RBAC | Rol tabanlı erişim | İşlem yetkisini role bağlama. | Admin ve SupportAgent izinli. | Tekrar |
| Resource-Based Authorization | Kaynak tabanlı yetki | Belirli kaynağa erişim hakkını denetleme. | Mevcut TicketAccessHandler korundu; liste kapsamı ayrıca Visible ve tenant filtresinden gelir. | Tekrar |
| Claim | Kimlik beyanı | Doğrulanmış kullanıcı hakkında taşınan alan. | CurrentUser.UserId, assignedToMe için kullanılır. | Tekrar |
| Conditional Rendering | Koşullu gösterim | UI parçasını koşula göre üretme. | Customer'a atama seçimi gösterilmez; güvenlik kararı yine backend'dedir. | Yeni odak |

## 9. Tenant izolasyonu

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Tenant Isolation | Firma verisi yalıtımı | Bir firmanın verisinin diğerine açılmaması. | Atlas ve Poyraz yönlerinde filtre testleri. | Tekrar |
| Global Query Filter | Genel sorgu filtresi | Entity okumalarına otomatik ortak koşul ekleme. | TenantId kısıtı yeni atama sorgusunda korunur. | Tekrar |
| Composite Foreign Key | Bileşik yabancı anahtar | Birden fazla sütunla ilişki kurma. | TenantId ve kullanıcı/talep kimliği ilişkileri korunur. | Tekrar |
| Customer Ownership | Müşteri sahipliği | Firma içindeki müşterinin yalnızca kendi kaydına erişmesi. | Visible, Customer için CreatedByUserId koşulu ekler. | Yeni odak |
| Information Disclosure | Bilgi ifşası | Gereksiz yanıt farkıyla gizli bilgi açığa çıkarma. | Yabancı ve bulunmayan personel için aynı boş liste davranışı. | Yeni odak |
| Negative Test | Olumsuz senaryo testi | İzin verilmemesi gereken işlemi deneme. | Customer filtre reddi ve cross-tenant sonuçların boş olması. | Tekrar |

## 10. React ve TypeScript

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Local State | Yerel durum | Bileşenin kontrol ettiği arayüz verisi. | search, status, priority, assignment ve page. | Tekrar |
| Controlled Input | State ile yönetilen alan | Değeri React state'inden gelen form alanı. | Tek atama select'i. | Tekrar |
| Type Guard | Tip koruyucusu | Çalışma zamanındaki kontrolle tipi daraltma. | isStatus sözlükte kendi property varlığını denetler. | Yeni odak |
| Type Predicate | Tip doğrulama dönüşü | Fonksiyon sonucunun tipi daraltacağını bildirme. | value is Status. | Yeni odak |
| Object.hasOwn | Nesnenin kendi alanı kontrolü | Prototype zincirinden gelen alanları kabul etmeden anahtar doğrulama. | toString ve constructor history durumu sayılmaz. | Yeni odak |
| Pick / Omit / Partial | Tip alanı seçme/çıkarma/opsiyonelleştirme | Mevcut tiplerden daha dar tip üretme. | History girdisi Pick; filtre değişimi Partial ve Omit. | Yeni odak |
| Immutable Update | Değiştirmeden yeni değer üretme | Eski state nesnesini değiştirmeden yenisini kurma. | updateTicketFilters spread ile page=1 döndürür. | Yeni odak |
| URLSearchParams | URL parametre oluşturucusu | Değerleri URL için güvenli biçimde kodlama. | Aramada & karakteri ayrı parametreye dönüşmez. | Yeni odak |
| Responsive Layout | Ekrana uyumlu yerleşim | Alanları mevcut genişliğe göre yerleştirme. | Personel filtresi için flex-wrap; görsel kabul kullanıcıya bırakıldı. | Yeni odak |

## 11. TanStack Query ve cache yönetimi

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| TanStack Query | Sunucu verisi yönetimi | API sonuçlarının yüklenmesini ve cache'ini yönetme. | Talep ve personel sorguları. | Tekrar |
| Server State | Sunucu durumu | Asıl kaynağı backend olan veri. | Filtrelenmiş talepler ve personeller. | Tekrar |
| Query Key | Sorgu anahtarı | Cache kayıtlarını birbirinden ayıran kimlik. | tickets, list ve query string. | Tekrar |
| Cache Key Isolation | Cache anahtarı ayrımı | Farklı istekleri aynı cache kaydına karıştırmama. | Atama, mine ve sayfa farklı key üretir. | Tekrar |
| Dependent / Conditional Query | Koşullu sorgu | Bir koşul sağlanınca veri çekme. | agents sorgusunun enabled değeri personel rolüne bağlı. | Yeni odak |
| Cache Invalidation | Cache güncelliğini geçersiz kılma | Değişen verinin yeniden yüklenmesini sağlama. | Mevcut tickets prefix invalidation korunur. | Tekrar |
| Prefix Matching | Önek eşleştirme | Ortak başlangıçlı query key'lerini birlikte hedefleme. | tickets altında tüm atama varyantları invalid olur. | Yeni odak |
| Refetch | Yeniden veri çekme | Aynı sorguyu sunucuya tekrar gönderme. | Personel listesi hata durumunda Tekrar dene. | Tekrar |
| Loading / Error / Empty State | Yükleniyor / hata / boş durum | Veri akışının farklı sonuçlarını kullanıcıya anlatma. | Personel hatası genel atama seçeneklerini engellemez. | Tekrar |
| Pagination Reset | Sayfa sıfırlama | Filtre değişince sonuçların ilk sayfasına dönme. | updateTicketFilters page değerini 1 yapar. | Yeni odak |

## 12. Lokalizasyon

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Localization | Yerelleştirme | Arayüz ifadesini kullanıcı diline uyarlama. | ND-002 durum geçmişi Türkçeleştirildi. | Yeni odak |
| Label Mapping | Etiket eşleştirmesi | Teknik değeri kullanıcı metnine dönüştürme. | Mevcut statusLabels yeniden kullanıldı. | Yeni odak |
| Parsing | Ayrıştırma | Metnin beklenen parçalarını ayırma. | Eski ve yeni durum, tam ayraç üzerinden ayrılır. | Yeni odak |
| Runtime Validation | Çalışma zamanı doğrulaması | Dış verinin gerçekten beklenen değerde olduğunu kontrol etme. | Her iki durum sözlükte bulunmadan dönüşüm yapılmaz. | Yeni odak |
| DRY | Tekrardan kaçınma | Aynı bilginin birden fazla kaynağa kopyalanmasını azaltma. | Yeni durum sözlüğü oluşturulmadı. | Yeni odak |

## 13. Yazılım testleri

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Unit Test | Birim testi | Dar bir davranışı tek başına sınama. | History ve ticketFilters fonksiyon testleri. | Tekrar |
| Integration Test | Entegrasyon testi | Bileşenleri birlikte sınama. | Gerçek API ve PostgreSQL ile filtre kontrolü. | Tekrar |
| Regression Test | Regresyon testi | Önceki davranışın bozulmadığını kontrol etme. | History 32 test ve mevcut backend testleri korundu. | Tekrar |
| Acceptance Test | Kabul testi | Gereksinimi gözlenebilir sonuçla sınama. | Kullanıcı 16 manuel kabul testi bildirdi. | Tekrar |
| Smoke Test | Temel akış kontrolü | Sistemin temel yollarını deneme. | smoke.mjs bugün 241 kontrole genişledi. | Tekrar |
| Test Fixture | Test verisi/bağlamı | Tekrarlanabilir kontrol için hazırlanan veri. | ND-005 iki tenant'ta 10 sentetik talep oluşturur. | Tekrar |
| Assertion | Doğrulama ifadesi | Beklenen ile gerçek sonucu karşılaştırma. | ID listesi, total, page ve pageSize eşitliği. | Tekrar |
| Test Isolation | Testlerin ayrıştırılması | Bir çalıştırmanın verisinin diğerini etkilemesini sınırlama. | Benzersiz ND005 arama etiketi; veritabanı tamamen temizlenmez. | Yeni odak |
| Manual Testing | Manuel test | İnsan tarafından arayüz ve davranış kontrolü. | 16/16 sonucu kullanıcı/PR beyanı olarak ayrıldı. | Tekrar |
| Test Coverage | Test kapsamı | Hangi davranışların sınandığı. | 63 test DOM etkileşim kapsamı veya coverage yüzdesi değildir. | Tekrar |
| node:test | Node yerleşik test aracı | Ek framework olmadan otomatik test çalıştırma. | npm test history ve filtre dosyalarını çalıştırır. | Yeni odak |

## 14. Code Review ve kalite kontrolleri

| İngilizce terim | Türkçe karşılığı | Açıklama | NovaDesk örneği / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Code Review | Kod incelemesi | Değişikliğin doğruluğunu, kapsamını ve okunurluğunu değerlendirme. | Diff üzerinden backend sözleşmesi ve UI sınırları incelendi. | Tekrar |
| Type Checking | Tip denetimi | Derleme öncesi tip uyumsuzluklarını bulma. | npm run typecheck. | Tekrar |
| Linting | Statik kural denetimi | Kodun belirlenmiş kurallara uyumunu kontrol etme. | npm run lint. | Tekrar |
| Build | Derleme/paketleme | Kaynağı çalıştırılabilir çıktıya dönüştürme. | dotnet build ve Vite production build. | Tekrar |
| Whitespace Check | Boşluk biçimi kontrolü | Diff'te hatalı boşlukları saptama. | git diff --check; mantıksal doğruluk kanıtı değildir. | Yeni odak |
| Evidence-based Reporting | Kanıta dayalı raporlama | Her sonucu kaynağı ve sınırıyla açıklama. | Yerel TRX/JSON, kullanıcı kabulü ve uzak CI ayrı yazıldı. | Yeni odak |
| Scope Control | Kapsam kontrolü | Görev dışı değişikliklerden kaçınma. | Gün sonu işinde yalnızca dokümantasyon değiştirildi. | Yeni odak |

## Birbirine karıştırılmaması gerekenler

| Kavramlar | Ayrım |
|---|---|
| mine / assignedToMe | İlki oluşturduğum, ikincisi bana atanmış talepler; birlikte kesişim oluşturur. |
| UI visibility / Authorization | Menü veya filtreyi gizlemek erişim güvenliği değildir; backend ayrıca reddeder. |
| Query Key / Cache Invalidation | Anahtar sonucu ayırır; invalidation güncelliğini geçersiz kılar. |
| Action Runtime / Project Node.js | Action yürütme ortamı ile frontend komutlarının Node seçimi ayrı yapılandırmalardır. |
| Re-run success / Permanent fix | Aynı kodun ikinci denemede geçmesi kalıcı ağ düzeltmesi kanıtı değildir. |
| Local test / Remote CI / Manual acceptance | Ayrı ortamlarda ve farklı kanıtlarla doğrulanırlar; birbirlerinin yerine geçmezler. |
| Passing tests / Independent skill | Test başarısı ürün davranışı hakkında kanıttır; geliştiricinin bağımsız kodlama düzeyini ölçmez. |

## Atama filtresinin uçtan uca akışı

1. Personel rolü liste bileşeninde doğrulanır; personel sorgusu koşullu etkinleşir. Bu yalnızca UI kararıdır.
2. Tek select yerel assignment state değerini değiştirir; diğer filtreler korunur, page 1 olur.
3. ticketListQuery tek uygun parametreyi URLSearchParams ile üretir; aynı query string Query Key ayrımına girer.
4. useQuery API istemcisi üzerinden GET /api/tickets isteğini gönderir. Filtreleme tarayıcıda yapılmaz.
5. Mevcut kimlik doğrulama sonrası backend parametreleri ve rolü denetler; tenant kapsamı ve Customer sahipliği korunur.
6. IQueryable koşulları birleştirilir; CountAsync toplamı, sıralama ve Skip/Take sayfayı belirler.
7. UI loading/error/empty veya tabloyu gösterir. Atama mutation sonrasında mevcut tickets prefix invalidation sonuçların yenilenmesini sağlar.

## İncelenen kaynaklar

- [TicketEndpoints](../../src/backend/NovaDesk.Api/Modules/Tickets/TicketEndpoints.cs), [AppDbContext](../../src/backend/NovaDesk.Api/Infrastructure/AppDbContext.cs), [CurrentUser](../../src/backend/NovaDesk.Api/Infrastructure/CurrentUser.cs)
- [Liste ve detay ekranları](../../src/frontend/src/pages.tsx), [navigasyon](../../src/frontend/src/main.tsx), [API istemcisi](../../src/frontend/src/api.ts)
- [Filtre yardımcıları](../../src/frontend/src/ticketFilters.ts), [filtre testleri](../../src/frontend/src/ticketFilters.test.ts), [history dönüşümü](../../src/frontend/src/history.ts), [history testleri](../../src/frontend/src/history.test.ts)
- [API entegrasyon kontrolleri](../../scripts/assignment-filters.mjs), [smoke akışı](../../scripts/smoke.mjs), [CI workflow](../../.github/workflows/ci.yml)

[README](../../README.md) · [İkinci gün raporu](../workdays/day-002.md)
