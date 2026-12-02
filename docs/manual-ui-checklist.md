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
