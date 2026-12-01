# Geliştirme ortamı

İlk kurulum için README'deki Docker akışını kullanın. `.env` gizli anahtarları içerir; `docker compose config` parametresiz çıktısı secret içerebileceğinden doğrulamada `--quiet` kullanın. `.env.example` yalnızca placeholder ve sentetik Development parolası içerir.

## Host üzerinde geliştirme

Docker tam yığını çalışırken aynı portlarda host süreçleri başlatmayın. Aşağıdaki komutlar yalnızca NovaDesk frontend/backend container'larını durdurur; PostgreSQL volume'unu korur. İsteğe bağlı override PostgreSQL'i 127.0.0.1:5435 üzerinde açar. Bu portu önce kontrol edin.

```powershell
Get-NetTCPConnection -State Listen -LocalPort 5435 -ErrorAction SilentlyContinue
docker compose stop frontend backend
docker compose -f compose.yaml -f infra/compose.local.yaml up -d postgres
dotnet tool restore
dotnet restore
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/run-backend.ps1
```

Başka terminalde:

```powershell
npm --prefix src/frontend ci
npm --prefix src/frontend run dev
```

Bu host geliştirme yolu varsayılan 5085/5175 portlarını kullanır; farklı port seçtiyseniz Vite proxy/port ve `AllowedOrigins` ayarlarını birlikte değiştirin. Docker akışına dönerken host süreçlerini kendi terminallerinden kapatıp `docker compose up -d --build --wait` çalıştırın. DB bağlantısı ve seed değişkenlerini run-backend scripti `.env` içinden yalnızca kendi process ortamına yükler.

## Migration ve seed

`Infrastructure/Migrations` içindeki InitialSchema gerçek EF Core migration'ıdır. Yeni model değişikliğinde:

```powershell
dotnet ef migrations add MeaningfulName --project src/backend/NovaDesk.Api --output-dir Infrastructure/Migrations
dotnet ef migrations has-pending-model-changes --project src/backend/NovaDesk.Api
```

DesignTimeDbContextFactory migration üretmek için kullanılır. `database update` gerekiyorsa `ConnectionStrings__Default` ortam değişkenine uygun yerel bağlantıyı verin; parola komut geçmişine yazılmamalıdır. Development uygulaması `Database__Initialize=true` olduğunda `MigrateAsync` ardından seed çalıştırır; Docker ve run-backend scriptinde bu ayar açıktır. Tek initializer kullanın.

Seed yalnızca bulunmayan firmayı oluşturur; yarım firma oluşturma transaction ile geri alınır. Parola değişimi veya mevcut demo veriyi sıfırlama amacıyla seed tekrar çalıştırılmaz. Production'da otomatik migration/seed yapılmaz; migration script/bundle ayrı kontrollü deploy adımında uygulanmalıdır.

## Sorun giderme

- Backend unhealthy: `docker compose logs --tail 100 backend`; önce DB health ve ortam ayarlarını kontrol edin.
- Port dolu: `.env` portlarını değiştirin; `AllowedOrigins` Compose tarafından frontend portundan oluşturulur.
- Login 401: firma kodu ve hesaptaki firma eşleşmeli; arka arkaya beş yanlış parola hesabı 15 dakika kilitler.
- Güncelleme 409: başka işlem kaydı değiştirmiştir; detay sayfasını yenileyin.
- Windows script encoding: PowerShell scriptleri UTF-8 BOM olarak tutulur.
- Repository yolunda boşluk varsa shell path'lerini tırnaklayın. Secret'ları loglara kopyalamayın.

Genel Docker prune, başka Compose projesini durdurma veya volume silme komutları bu kurulumun parçası değildir.
