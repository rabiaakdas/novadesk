# İş günü 017 — Teknik kavramlar sözlüğü

Tarih: 23 Aralık 2026. [Gün 17 raporu](../workdays/day-017.md) kapsamında **18 kavram: 5 yeni odak, 13 pekiştirme**.

Yeni odak, bu gün ayrı ele alınan kavramı belirtir; kişinin ilk öğrenme anını kanıtlamaz. Sınıflandırma ilgili [Gün 1](day-001-glossary.md), [Gün 3](day-003-glossary.md), [Gün 4](day-004-glossary.md) ve [Gün 10](day-010-glossary.md) kayıtlarıyla sınırlı karşılaştırmaya dayanır. Normalization, Validation, Local/Server State ve React Key gibi eşdeğer başlıklar pekiştirme sayılmıştır; tüm geçmiş yeniden taranmadı.

## Girdi doğrulaması ve yerelleştirme

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Input Normalization | Girdi normalleştirme | Girdiyi saklanacak tutarlı biçime dönüştürür. | Başlık, açıklama, görünen ad ve firma adı Trim edilir. | Pekiştirme |
| Raw Input Validation | Ham girdi doğrulaması | Dönüşüm öncesindeki zorunluluk ve uzunluk sınırlarını denetler. | Fazla uzun girdi Trim ile kısalacak olsa da ham maksimum korumasından kaçamaz. | Yeni odak |
| Normalized Validation | Normalleştirilmiş değeri doğrulama | Kaydedilecek son değerin kurallara uygunluğunu kontrol eder. | Boşluklar çıkarılınca minimumun altında kalan değer reddedilir. | Yeni odak |
| Trim | Uç boşluklarını temizleme | Metnin başındaki ve sonundaki boşlukları kaldırır; içeriğin ortasını değiştirmez. | Kullanıcı görünen adı normalize edilir; parola keyfi olarak Trim edilmez. | Pekiştirme |
| Data Annotations | Bildirimsel doğrulama nitelikleri | DTO alanına Required, uzunluk veya biçim kuralı bağlar. | Beş DTO'nun mevcut kurallarına Türkçe ErrorMessage eklendi. | Pekiştirme |
| Localization | Yerelleştirme | Kullanıcıya sunulan metni hedef dile uygun hale getirir. | DisplayName için görünen ad denildi; HTTP hata yapısı değişmedi. | Pekiştirme |
| Business Invariant | Korunması gereken iş kuralı | İşlem hangi yoldan yapılırsa yapılsın geçerli kalması gereken koşuldur. | Saklanan başlık mevcut minimum/maksimum uzunluğu sağlamalıdır. | Yeni odak |
| Boundary Testing | Sınır değeri testi | Alt/üst sınırı ve hemen dışındaki değerleri sınar. | Trim sonrası minimum, ham maksimum ve yalnız boşluk girdileri test edildi. | Yeni odak |

## React bileşen kimliği ve durum

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| React Local State | Bileşene ait yerel durum | Bileşen örneğinin kendi kullanıcı etkileşim verisidir. | Yorum taslağı ve düzenleme görünürlüğü yerel tutulur. | Pekiştirme |
| Component Identity | Bileşen kimliği | React'in aynı bileşen örneğini koruyup korumayacağını belirler. | Talep kimliği ve session generation, state kapsamını ayırır. | Pekiştirme |
| Mount | Bileşenin oluşturulması | Bileşenin yeni örneğinin ağaçta yer almasıdır. | Yeni talepte yeni form state'i başlar. | Pekiştirme |
| Unmount | Bileşenin kaldırılması | Bileşen örneğinin ağaçtan çıkarılmasıdır; sunucu işlemini geri almaz. | Eski form kaldırıldığında devam eden mutation'ın güvenliği ayrıca scope ile korunur. | Pekiştirme |
| Remount | Yeniden oluşturma | Önceki örneği bırakıp yeni bir bileşen örneği başlatır. | Talep/oturum değişiminde gerekli; her version refetch'inde taslak sıfırlamak için kullanılmaz. | Pekiştirme |
| State Isolation | Durum izolasyonu | Farklı bağlamların yerel verilerini birbirine karıştırmamaktır. | Önceki talebin yorumu yeni talebe taşınmaz. | Pekiştirme |
| Server State | Sunucu durumu | Yetkili kaynağı sunucu olan veridir. | Talebin güncel durumu ve version'ı refetch ile gelir. | Pekiştirme |
| Client State | İstemci durumu | Arayüzde tutulan, henüz sunucuya kaydedilmemiş veridir. | Düzenleme taslağı güncel sunucu kopyasından ayrı tutulur. | Pekiştirme |

## Mutation ve concurrency

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı | Öğrenme durumu |
|---|---|---|---|---|
| Mutation-specific Cleanup | İşleme özel form temizliği | Başarıda yalnız ilgili işlemin yerel durumunu temizler. | Atama veya durum güncellemesi yorum taslağını temizlemez. | Yeni odak |
| Optimistic Concurrency | İyimser eşzamanlılık | Yazma sırasında beklenen version üzerinden çakışmayı saptar. | Taslak başlangıç version'ıyla gönderilir; refetch'in yeni version'ı sessizce kullanılmaz. | Pekiştirme |

## Kavram ayrımları

Ham doğrulama ile normalize doğrulama birbirinin yerine geçmez. Remount talep/oturum değişiminde izolasyon sağlar; kaydedilmemiş taslağı her refetch'te sıfırlamak doğru değildir. Başarılı hedefli testler, code review'da bulunan izin kaybı probleminin çözülmüş olduğunu göstermedi; ND-043 ertesi güne devretti.

[README](../../README.md) · [Günlük rapor](../workdays/day-017.md) · [Sonraki sözlük](day-018-glossary.md)
