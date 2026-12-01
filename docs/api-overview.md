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
| GET /tickets | `search,status,priority,categoryId,mine,page,pageSize` |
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
