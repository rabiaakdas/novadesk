# İş günü 013 — Teknik kavramlar sözlüğü

Tarih: 17 Aralık 2026. [Günlük rapor](../workdays/day-013.md), bildirilen eğitim kapsamı ve önceki ND-026 geliştirme sonuçları temel alınmıştır; bu belgelemede kaynak kod yeniden incelenmedi.

**3 kategoride 15 kavram: 13 yeni odak, 2 pekiştirme.**

Önceki sözlüklerin terim satırları karşılaştırıldı; Regression Testing / Regression Test ve Test Mocking / Mock adları aynı kavram olarak değerlendirilir. Yeni odak, sözlük dizisinde ayrı açıklama olarak ilk ele alınmayı belirtir; kişinin ilk öğrenme anı veya bağımsız yeterliliği değildir.

## Tarayıcı desteği ve güvenli geri dönüş

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Secure Context | Güvenli bağlam | Tarayıcının güvenilir kabul ettiği yürütme bağlamıdır; bazı Web API’leri yalnızca bu bağlamda sunulur. HTTPS ve güvenilir yerel geliştirme bağlamları bu ayrımda önemlidir. | randomUUID kullanılabilirliğinin ortama bağlı olabileceği eğitimde ele alındı; gerçek tarayıcı testi yapılmadı. | Yeni odak |
| Feature Detection | Özellik desteği kontrolü | Tarayıcı adı veya sürümü varsaymak yerine gerekli özelliğin kullanılabilirliğini değerlendirir. API mevcut olsa bile çağrı hata verebilir. | UUID yokluğu ve çağrı hatası güvenli geri dönüşle ele alındı. | Pekiştirme |
| Fallback Mechanism | Alternatif çalışma mekanizması | Bir özellik kullanılamadığında tanımlı ve güvenli mevcut davranışa geçiştir. | Kanal kurulamazsa tek sekmeli auth akışı sürer; alternatif UUID üretilmez. | Yeni odak |
| Graceful Degradation | Kontrollü işlev azaltımı | İsteğe bağlı bir özellik kaybolduğunda temel işlevleri çalışır tutar. | Cross-tab bildirim kapanabilir; login/refresh/logout hata nedeniyle durmaz. | Yeni odak |
| UUID | Evrensel benzersiz tanımlayıcı | Kimliklerin çakışma olasılığını azaltan standart biçimli tanımlayıcıdır; tek başına yetkilendirme kanıtı değildir. | Kanal kaynak kimliği randomUUID ile oluşturulur; güvensiz rastgele üretime geçilmez. | Yeni odak |
| Browser Compatibility | Tarayıcı uyumluluğu | API desteği ve davranışının tarayıcı/çalışma ortamları arasında uygunluğudur. | ND-026 eksik veya hata veren UUID API’sine dayanıklılık ekler; tüm tarayıcılar doğrulanmadı. | Yeni odak |

## Hata izolasyonu ve kaynak yaşam döngüsü

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Exception Handling | İstisna yönetimi | Bir işlemin hatasını uygun sınırda yakalayıp kontrollü davranış belirler. | UUID ve kanal kapatma hataları auth başlatma akışına taşınmaz. | Yeni odak |
| Defensive Programming | Savunmacı programlama | Bağımlı özelliklerin beklenen koşulları sağlamayabileceğini dikkate alır. | İsteğe bağlı tarayıcı API’sinin eksik veya başarısız olması hesaba katılır. | Yeni odak |
| Best-Effort Cleanup | Sonucu garanti edilmeyen temizleme girişimi | Kaynak kapatmayı dener; cleanup başarısızlığının asıl güvenli geri dönüşü bozmasını engeller. | channel.close hata verse de exception auth akışına yayılmaz; fiziksel kapanma garanti edilmez. | Yeni odak |
| Resource Cleanup | Kaynak temizleme | Artık kullanılmayacak bağlantı veya abonelikleri serbest bırakır. | UUID oluşturulamayan kanal kapatılmaya çalışılır; mesaj/auth abonelikleri kurulmaz. | Yeni odak |
| Fault Isolation | Hata izolasyonu | Bir bileşenin hatasının diğer işlevleri etkilemesini sınırlar. | BroadcastChannel başlatma hatası temel authentication işlevlerinden ayrılır. | Yeni odak |
| No-op Function | Etkisiz fonksiyon | Çağrıldığında ek yan etki üretmeden dönen fonksiyondur. | Başlatma başarısızlığında dönen cleanup güvenle tekrar çağrılabilir. | Yeni odak |

## Hedefli doğrulama

| İngilizce terim | Türkçe karşılık | Açıklama | NovaDesk karşılığı / sınırı | Öğrenme bağlantısı |
|---|---|---|---|---|
| Regression Testing | Regresyon testi uygulaması | Düzeltme sırasında mevcut davranışların korunmasını denetler. | 24 mevcut test korunurken 4 yeni uyumluluk senaryosu eklendi. | Pekiştirme |
| Test Mocking | Testte bağımlılık taklidi | Dış bağımlılıkları kontrollü davranışlarla değiştirerek belirli koşulları sınar. | crypto, kanal ve fetch davranışları denetlenir; gerçek tarayıcı kanıtı değildir. | Yeni odak |
| Property Descriptor | Özellik tanımlayıcısı | JavaScript nesne özelliğinin değer, getter ve yapılandırılabilirlik gibi niteliklerini tanımlar. | Testte global crypto özelliği geçici değiştirilir ve özgün tanımlayıcı finally ile geri yüklenir. | Yeni odak |

[README](../../README.md) · [Önceki sözlük](day-012-glossary.md)
