# Vercel + Supabase kurulumu

Tanıtım sayfası herkese açık, kişisel panel ise Supabase hesabına bağlıdır. Footer'daki küçük yaprak giriş ekranını açar. Yaprağın yeri erişim koruması değildir: gerçek koruma Supabase Auth ve veritabanındaki RLS kurallarıdır.

## 1. Supabase

1. Kendi Supabase hesabında bir proje oluştur. Parolanı veya secret/service-role anahtarını GitHub'a ya da sohbete gönderme.
2. SQL Editor'de `supabase/migrations/202612290001_workspace.sql` dosyasını bir kez çalıştır. Mevcut tablo üzerine otomatik silme/migrasyon yapılmaz.
3. Authentication ayarlarında **yeni kullanıcı kaydını kapat**; e-posta/şifre girişini açık bırak. Authentication → Users üzerinden kendi hesabını oluştur. Şifreyi yalnızca Supabase arayüzünde belirle. Bu uygulama açık kayıt formu sağlamaz.
4. Proje URL'sini ve **publishable** anahtarı proje bağlantı/API ayarlarından al. Eski projelerdeki `anon` anahtarı da bu tarayıcı istemcisi için kullanılabilir. **Secret veya service-role anahtarı kullanma.**
5. `.env.example` dosyasını `.env.local` olarak kopyala; `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY` alanlarını doldur. `.env.local` Git tarafından dışlanır. Bu iki değer tarayıcı paketinde görünür; gizlilik anahtarı değil, RLS ile sınırlandırılmış istemci yapılandırmasıdır.
6. `npm run dev` ile sayfayı aç. En alttaki yaprağa tıkla ve hesabınla giriş yap. Yeni hesap boş başlar. Eski yerel veriler aynı origin'deyse taşımayı seçebilirsin. Farklı origin'den taşırken önce eski sürümden JSON dışa aktar, yeni panelden içe aktar.

Şifre sıfırlama bağlantısını Supabase kullanıcı yönetiminden gönder. Bu sürümde uygulama içi self-service şifre sıfırlama yoktur.

## 2. Vercel

1. Vercel'de GitHub'daki `ysude/The-Becoming` deposunu import et. Geliştirme dalını önce Preview deployment olarak dene.
2. Framework: Vite. Build: `npm run build`. Output: `dist`. Node: 22.
3. Environment Variables'a iki public değeri ekle: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`. Preview ve Production ortamlarını ayrı kontrol et.
4. Deploy et. Bu değerler build sırasında pakete girer; değişiklikten sonra yeniden deploy gerekir. Supabase parolası veya service-role anahtarı Vercel'e de gerekmez.
5. Supabase Site URL ayarını final HTTPS adresiyle eşleştir. Gelecekte e-posta bağlantılı akışlar eklenirse izin verilen redirect adreslerini de sınırla.
6. Telefon ve tablette aynı HTTPS adresini aç, footer yaprağından aynı hesapla giriş yap. Ana ekrana tarayıcı kısayolu ekleyebilirsin; bu sürüm offline kurulabilir PWA değildir.

Vercel statik `dist` çıktısını sunar; Docker imajı Vercel'e yüklenmez. Docker alternatif yerel/kendi sunucu dağıtımı içindir. GitHub Pages de ön yüzü sunabilir, ancak bu sürümün seçili dağıtımı Vercel'dir.

## 3. Docker

Docker Desktop/Engine çalışırken:

```sh
# Public yapılandırmayı .env dosyasına koy (aynı iki VITE_ değişkeni).
docker compose up --build -d
docker compose ps
```

Adres: `http://localhost:8080`. Yapılandırma boşken tanıtım sayfası çalışır; giriş kapalıdır. `compose.yaml` yalnızca 127.0.0.1'e bağlanır. Üretimde HTTPS reverse proxy arkasında çalıştır; portu internete açmadan önce proxy ve domainini yapılandır. İmaj root olmayan Nginx kullanır; dosya sistemi read-only, çalışma alanı `/tmp` için tmpfs'tir. `/health` sağlık kontrolüdür.

```sh
docker compose down
```

Veritabanı konteynerde değildir: seçtiğin mimaride Supabase yönetilen PostgreSQL ve Auth hizmetidir. Konteyneri silmek Supabase verilerini silmez. Yeni public env değerleri için imajı yeniden build et.

## Veri davranışı

- Bir kullanıcı = bir sürümlü JSON çalışma alanı; görevler, hedefler, alışkanlıklar, günlük, ders oturumları, alan kayıtları ve Creator Kit aynı atomik kayıt içindedir.
- RLS, yalnızca `auth.uid()` sahibinin okuma/yazmasına izin verir; anonim erişim kapalıdır. Uygulama başka kullanıcı kimliği adına kayıt isteğini de reddeder.
- Yerel cache kullanıcı kimliğine göre ayrıdır. 700ms gecikmeyle kayıt, 30 saniyede bir ve pencereye dönüşte yenileme yapılır. Bu gerçek zamanlı ortak düzenleme değildir.
- İnternet kesilirse değişiklikler cihazda bekler. Yeniden bağlanınca eşitlemeyi dener. Sayfanın hiç yüklenemediği internet yokluğu için service worker yoktur.
- Başka cihaz daha yeni sürüm kaydettiyse üzerine sessizce yazılmaz. Yerel JSON yedeği indirip sunucu veya cihaz sürümünü seçersin. Tek tek alan birleştirme yoktur.
- Çıkış yerel auth oturumunu kapatır; çevrimdışı düzenlemeyi korumak için kullanıcıya ait cache'i silmez. Paylaşılan cihaz kullanıyorsan tarayıcı profili/verisi temizliğini kendin yönet. Gizli düğme ya da çıkış, cihaz diskindeki eski cache'i şifrelemez.
- İçe aktarma ve sıfırlama hesap verisini değiştirir, diğer cihazlara eşitlenir. Düzenli JSON yedeği al. Supabase sağlayıcı yedeklerini ayrıca hesabının planına göre yönet.

## Canlıya geçmeden test

1. Girişsizken yalnızca intro görünür; panel ve kayıtlar açılmaz.
2. Yanlış şifre hatası; doğru şifre paneli açar; çıkış introya döner.
3. Bir cihazda not yaz, diğer cihazda “Eşitle” ile al.
4. İki cihazı aynı kayıt sürümündeyken düzenle; ikinci kayıtta çakışma seçimini doğrula.
5. Tarayıcı bağlantısını kes, not yaz, bağlantıyı aç; bekleyen kaydı doğrula.
6. JSON yedeği al; A4 kart/defter önizlemesini kontrol et.

SQL/RLS testleri gerçek PostgreSQL motorunun gömülü PGlite sürümünde iki hesap ve anonim rolle çalıştırılır. Bunlar Supabase projesinin canlı Auth/HTTP bağlantısı doğrulanmış demek değildir; canlı proje yapılandırmasıyla yukarıdaki kontrolü tamamla.

Başvurular: [Supabase React Auth](https://supabase.com/docs/guides/auth/quickstarts/react), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Vite dağıtımı](https://vite.dev/guide/static-deploy.html).
