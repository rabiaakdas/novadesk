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
