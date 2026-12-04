# İş günü 004 — Teknik kavramlar sözlüğü

Tarih: 4 Aralık 2026. [Günlük rapor](../workdays/day-004.md), mevcut ND-009 uygulaması ve belirtilen EDU-002/EDU-003 kapsamı esas alınmıştır. Erişilemeyen eğitim konuşmalarının tamamının incelendiği veya kavramların bağımsız uygulama düzeyinde öğrenildiği iddia edilmez.

**Pekiştirme:** terim önceki üç sözlük tablosunda aynı İngilizce adla bulunur (büyük/küçük harf farkı yok sayılır). **Yeni odak:** önceki sözlüklerde ayrı terim satırı yoktur; bugünkü kapsamda ayrıca açıklanır. Bu, kişinin kavramla hayatında ilk kez karşılaştığı anlamına gelmez. Özellikle Applied State ve React Key önceki uygulamalarda bulunmuş olabilir; bugün ayrı sözlük başlığıdır. Uygulanmayan mekanizmalar ve takip konuları örnek sütununda açıkça ayrılmıştır.

[Birinci gün](day-001-glossary.md) · [İkinci gün](day-002-glossary.md) · [Üçüncü gün](day-003-glossary.md)

Toplam **62 kavram**: **46 pekiştirme**, **16 yeni odak**, **16 kategori**.

## 1. Veritabanı ve EF Core

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| IQueryable | Sorgulanabilir ifade | Çalıştırılmadan önce koşulları birleştirilebilen sorgu temsilidir. | Geçmiş filtreleri CountAsync öncesinde birleştirilir. | Pekiştirme |
| Projection | Alan seçimi | Sonuç için gereken alanları seçer. | History yanıtına kayıt alanları ve aktör adı alınır. | Pekiştirme |
| AsNoTracking | İzlemesiz okuma | EF değişiklik takibini salt okumalarda devre dışı bırakır. | Geçmiş ve seçenek sorgularında kullanılır. | Pekiştirme |
| Composite Foreign Key | Bileşik yabancı anahtar | Birden çok kolonla ilişki bütünlüğünü sınırlar. | EDU-003 etiket ilişkisinde TenantId ve Id eşleşmesini tekrar ele aldı. | Pekiştirme |

## 2. Authentication ve Authorization

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Authentication | Kimlik doğrulama | İsteğin hangi geçerli oturuma ait olduğunu belirler. | Geçersiz history oturumu 401 alır. | Pekiştirme |
| Authorization | Yetkilendirme | Doğrulanmış kullanıcının işlemi yapma hakkını kontrol eder. | Geçmiş okuma talep erişim yetkisine bağlıdır. | Pekiştirme |
| Resource-Based Authorization | Kaynak bazlı yetkilendirme | Yetkiyi belirli kayıt üzerinden değerlendirir. | TicketAccess müşteri sahipliği ve tenant sınırını denetler. | Pekiştirme |
| RBAC | Rol bazlı erişim kontrolü | Rolün izin verdiği işlem türlerini belirler. | Üç rol de erişebildiği talebin geçmişini filtreleyebilir. | Pekiştirme |

## 3. Multi-Tenancy ve güvenlik

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Tenant Isolation | Firma verisi yalıtımı | Firmaların verilerine karşılıklı erişimi engeller. | Atlas–Poyraz kontrolleri iki yönde yapılır. | Pekiştirme |
| Global Query Filter | Genel sorgu filtresi | EF sorgularına ortak kapsam koşulu ekler. | Geçmiş ve kullanıcı okumaları doğrulanmış tenant ile sınırlanır. | Pekiştirme |
| Information Disclosure | Bilgi ifşası | Yetkisiz kişiye kayıt varlığı veya özel bilgi açılmasıdır. | Seçenekler tüm firma kullanıcılarını ve e-postaları döndürmez. | Pekiştirme |

## 4. Transaction ve Concurrency

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Transaction | İşlem bütünü | Birbiriyle ilişkili yazmaları bütün olarak ele alır. | EDU-002 mevcut talep ve audit atomikliğini tekrar etti. | Pekiştirme |
| Lost Update | Kaybolan güncelleme | Bir yazmanın başka güncellemeyi fark etmeden ezmesidir. | EDU-003 eğitim senaryosudur; yeni bulunan production hatası değildir. | Pekiştirme |
| Optimistic Concurrency | İyimser eşzamanlılık | Kaydın beklenen sürümde kaldığını yazma sırasında kontrol eder. | Mevcut ticket version kontrolü tekrar edildi. | Pekiştirme |
| Database Snapshot | Veritabanı anlık görünümü | Belirli anda tutarlı görülen kayıt kümesidir. | Count ve sayfa sorguları tek ortak snapshot garantisi vermez; yeni isolation mekanizması eklenmedi. | Yeni odak |

## 5. REST API

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| API Contract | API sözleşmesi | İstek, yanıt ve hata davranışlarının ortak anlaşmasıdır. | Yeni history endpoint totalCount döndürür; eski detay korunur. | Pekiştirme |
| Query String | Sorgu parametreleri | URL ile taşınan filtre ve sayfalama alanlarıdır. | action, field, actorId, from, to, page ve pageSize kullanılır. | Pekiştirme |
| Validation | Doğrulama | Girdinin biçim ve iş sınırlarını denetler. | Boş, tekrarlanan veya geçersiz parametreler 400 olur. | Pekiştirme |
| Backward Compatibility | Geriye dönük uyumluluk | Eski veri ve tüketicilerin çalışmasını sürdürür. | Nullable eski history alanları ve Detail fallback korunur. | Pekiştirme |

## 6. Server-Side ve Client-Side Filtering

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Server-side Filtering | Sunucuda filtreleme | Koşulları API/veritabanında uygular. | History sorgusu kayıtları belleğe toplamadan filtreler. | Pekiştirme |
| Client-Side Filtering | İstemcide filtreleme | İndirilmiş kayıtların tarayıcıda elenmesidir. | ND-009 bu yaklaşımı geçmiş kaynağı olarak kullanmaz; karşılaştırma için ele alınır. | Yeni odak |
| AND Filtering | Kesişimle filtreleme | Bir kaydın bütün koşulları sağlamasını gerektirir. | İşlem, alan, aktör ve tarih birlikte kullanılabilir. | Yeni odak |

## 7. Pagination

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Pagination | Sayfalama | Sonuç kümesini sınırlı parçalarla sunar. | Varsayılan geçmiş sayfası 20 kayıttır. | Pekiştirme |
| Offset Pagination | Başlangıç uzaklığıyla sayfalama | Önceki kayıtları atlayıp belirli sayıda sonuç alır. | Skip/Take kullanılır; büyük offset performansı ölçülmedi. | Yeni odak |
| Deterministic Ordering | Belirli sıralama | Eşit anahtarlar için de tutarlı sıra tanımlar. | CreatedAt DESC ardından Id DESC kullanılır. | Pekiştirme |
| TotalCount | Toplam kayıt sayısı | Filtrelenmiş kümenin sayfalama öncesi büyüklüğüdür. | UI toplamı backend yanıtından alır. | Yeni odak |

## 8. Tarih, UTC ve Time Zone

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| UTC | Eşgüdümlü evrensel zaman | Anları ortak zaman referansıyla ifade eder. | Yerel tarih sınırları API için UTC biçimine çevrilir. | Yeni odak |
| Time Zone | Saat dilimi | Yerel saat ve geçiş kurallarını tanımlar. | Tarayıcının yerel saat dilimi kullanılır. | Yeni odak |
| ISO 8601 | Standart tarih/zaman gösterimi | Tarih ve saatin açık biçimde yazılmasını sağlar. | Backend açık Z veya offset gerektirir. | Yeni odak |
| Half-Open Interval | Yarı açık aralık | Başlangıcı içerir, bitişi dışarıda bırakır. | from dahil, to hariç; seçilen bitiş gününün sonrası gönderilir. | Yeni odak |
| Daylight Saving Time | Yaz/kış saati geçişi | Yerel gün uzunluğunu 23 veya 25 saate değiştirebilir. | New York/Berlin testlerinde sonraki takvim günü kullanılır. | Yeni odak |

## 9. React ve TypeScript

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Component | Bileşen | Arayüzün yeniden kullanılabilir bölümüdür. | TicketHistoryPanel geçmiş formu ve sonuçlarını yönetir. | Pekiştirme |
| Controlled Input | State ile yönetilen girdi | Alan değeri React state ile eşleşir. | Filtre seçimleri taslak state içinde tutulur. | Pekiştirme |
| TypeScript | Tip denetimli JavaScript | Veri şekillerini geliştirme sırasında denetler. | HistoryPage ve HistoryFilterOptions sözleşmeleri tanımlıdır. | Pekiştirme |
| React Key | React kimlik anahtarı | Bileşen kimliğini ve state yaşamını belirler. | Panel ticketId değişince yeniden mount edilir. | Yeni odak |

## 10. State yönetimi

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Draft State | Taslak durum | Henüz sunucu sorgusuna uygulanmamış kullanıcı seçimleridir. | Filtrele öncesi seçilen alanlar sonucu değiştirmez. | Pekiştirme |
| Applied State | Uygulanmış durum | Son geçerli uygulamanın filtre ve sayfa bilgisidir. | Query Key bu durumdan oluşturulur. | Yeni odak |
| Pagination Reset | Sayfa sıfırlama | Filtre kapsamı değişince ilk sayfaya dönmektir. | Uygula ve temizle page=1 üretir. | Pekiştirme |
| Server State | Sunucu verisi durumu | Sunucudan alınan ve yeniden doğrulanabilen veridir. | History sonuçları TanStack Query ile tutulur. | Pekiştirme |

## 11. TanStack Query ve Cache

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Query Key | Sorgu kimliği | Cache sonuçlarını istek kapsamına göre ayırır. | TicketId, query string, page ve pageSize liste anahtarında temsil edilir. | Pekiştirme |
| Cache Invalidation | Önbelleği geçersizleştirme | Verinin güncelliğini yitirdiğini bildirir. | Yorum veya atama sonrasında geçmiş yeniden alınır. | Pekiştirme |
| Prefix Matching | Anahtar öneki eşleştirme | Bir anahtar ailesini birlikte hedefler. | ticket/id öneki history ve history-options sorgularını kapsar. | Pekiştirme |
| Refetch | Yeniden getirme | Sunucudan güncel sonucu tekrar ister. | Hata durumunda liste ve seçenekler ayrı yeniden denenir. | Pekiştirme |

## 12. Bağımlılık yönetimi ve Semantic Versioning

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Dependency | Bağımlılık | Uygulamanın kullandığı paket veya araçtır. | ND-008 ESLint bağımlılık ağacını inceledi. | Pekiştirme |
| Semantic Versioning | Anlamsal sürümleme | Major/minor/patch ile değişiklik niyetini ifade eder. | Outdated sonuçları otomatik yükseltme kararı sayılmadı. | Yeni odak |
| Deprecation | Kullanımdan kaldırma bildirimi | Bir API veya sürümün bırakılma yönünde olduğunu bildirir. | İlk uyarı yeniden üretilemedi; sonraki Docker uyarıları takipte. | Pekiştirme |
| npm audit | Bağımlılık güvenlik taraması | Bilinen güvenlik kayıtlarına göre paket ağacını denetler. | ND-008 için 0 açık bildirildi; tüm risklerin yokluğu anlamına gelmez. | Yeni odak |
| Install Script | Kurulum betiği | Paket kurulumu sırasında çalışabilen betiktir. | esbuild ile ilgili Docker uyarısının kök nedeni henüz doğrulanmadı. | Yeni odak |

## 13. Problem analizi ve debugging

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Reproduction | Yeniden üretme | Sorunu aynı koşullarda gözlenebilir hale getirmektir. | ESLint ilk uyarısının tekrar görülmemesi çözüm kanıtı sayılmadı. | Pekiştirme |
| Root Cause | Kök neden | Belirtiyi ortaya çıkaran temel sebeptir. | Docker uyarıları için henüz kesinleştirilmedi. | Pekiştirme |
| Expected / Actual Behavior | Beklenen ve gerçekleşen davranış | İş kuralı ile gözlemi karşılaştırır. | Atanmamış talebin çözülmemesi mevcut kural olabilir. | Pekiştirme |

## 14. Test stratejileri

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Regression Test | Gerileme testi | Yeni işin mevcut davranışları bozmadığını sınar. | QA-002 önceki testleri yeni kontrollerle birlikte kapsar. | Pekiştirme |
| Integration Test | Entegrasyon testi | Bileşenleri gerçek bağlantılarıyla sınar. | API/PostgreSQL sıralama, filtre ve izolasyon kontrolleri yapıldı. | Pekiştirme |
| Manual Testing | Manuel test | İnsan tarafından senaryoların uygulanmasıdır. | 24 ND-009 ve 20 E2E uygulaması geliştirici beyanıdır. | Pekiştirme |
| Test Count / Coverage | Test sayısı ve kapsam | Sayım, hangi davranışların ne ölçüde sınandığını tek başına göstermez. | 1020 kontrol code coverage yüzdesi değildir. | Pekiştirme |

## 15. Git ve CI/CD

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Pull Request | Değişiklik inceleme talebi | Bir branch değişikliğini inceleme ve birleştirme sürecidir. | ND-009 PR #7 ile main dalına alındı. | Pekiştirme |
| Merge Commit | Birleştirme kaydı | İki geliştirme hattının geçmişini birleştirir. | 0450254 iki ebeveynli merge kaydıdır. | Pekiştirme |
| CI | Sürekli entegrasyon | Değişikliklerde otomatik doğrulama çalıştırır. | PR ve main koşuları GitHub üzerinden success doğrulandı. | Pekiştirme |
| Opt-in Test | Açıkça etkinleştirilen test | Özel test grubunu bir ayarla açar. | CI iki DB_CHECKS bayrağını da zorunlu etkinleştirir. | Pekiştirme |

## 16. Yazılım mühendisliği ve teknik borç

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk kullanımı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Technical Debt | Teknik borç | İleride bakım veya performans çalışması gerektiren yükümlülüktür. | Detay response boyutu ve büyük offset sorguları açık konulardır. | Pekiştirme |
| Circular Dependency | Döngüsel bağımlılık | Modüllerin birbirlerine dolaylı veya doğrudan bağımlı olmasıdır. | Frontend main/pages/panel bağlantılarında bakım riski vardır. | Yeni odak |
| Evidence-based Reporting | Kanıta dayalı raporlama | Sonucu dayandığı kaynak ve sınırla birlikte aktarır. | Yerel log, uzak CI ve kullanıcı manuel beyanı ayrılır. | Pekiştirme |
