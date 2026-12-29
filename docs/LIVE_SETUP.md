# The Becoming · canlı bağlantı durumu

- Supabase organizasyonu: `ysude's Org`
- Proje: [The Becoming yönetim paneli](https://supabase.com/dashboard/project/wboqnmvmpcjnhacjqwju)
- Bölge: Frankfurt / eu-central-1
- Public API URL: `https://wboqnmvmpcjnhacjqwju.supabase.co`
- `create_becoming_workspace` migrasyonu uygulandı. `becoming_states` tablosunda RLS açık; hesap başına okuma/ekleme/güncelleme kuralları ve sürüm kontrollü kayıt fonksiyonu aktif.
- Anonim okuma/yazma istekleri canlı HTTP üzerinden reddedildi. Public kayıt kapatıldı; e-posta/şifre girişi açık, anonim giriş kapalı.
- Supabase güvenlik ve performans denetimlerinde bu kurulumdan sonra uyarı bulunmadı.
- Yerel `.env.local` (Vite) ve `.env` (Compose) public URL/publishable anahtarla yapılandırıldı. Bu dosyalar Git'e eklenmez. Secret/service-role anahtarı kullanılmadı.

## Kalan kullanıcı adımı

[Authentication → Users](https://supabase.com/dashboard/project/wboqnmvmpcjnhacjqwju/auth/users) → Add user → Create new user üzerinden kendi giriş hesabını oluştur. E-posta ve şifreyi yalnızca Supabase ekranında gir; sohbete yazma. Bu uygulama hesabı, Supabase yönetim hesabından ayrıdır. Ardından uygulamanın en altındaki yaprak simgesinden giriş yapabilirsin.

## Vercel

Vercel yayını henüz tamamlanmadı. Projeyi import ederken aşağıdaki environment değişkenlerini Preview ve Production ortamlarına ekle:

- `VITE_SUPABASE_URL`: yukarıdaki public API URL.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Supabase Connect / API Keys ekranındaki etkin publishable anahtar. Secret anahtar değil.

İki public değer yerel `.env.local` dosyasında hazırdır. Son HTTPS adresi oluştuğunda Supabase URL Configuration ayarını ve gerçek giriş/eşitleme akışını o adres üzerinden doğrula. Ayrıntılar [dağıtım rehberinde](DEPLOYMENT.md).

## Kontrol komutu

```sh
node scripts/check-supabase.mjs
```

Bu kontrol `.env.local` yapılandırmasıyla Auth erişimini, kayıt politikasını ve anonim erişimin reddedildiğini test eder; özel kullanıcı verisi okumaz. İki hesap arasındaki SQL/RLS ve çakışma davranışı `npm test` içindeki PostgreSQL testleriyle ayrıca doğrulanır. Gerçek kullanıcının girişinden sonraki çoklu cihaz testi kullanıcı hesabı oluşturulduktan sonra yapılmalıdır.
