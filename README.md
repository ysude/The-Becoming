# The Becoming Project · 2027 Green Edition

Türkçe, mobil uyumlu, yerel öncelikli 90 günlük kişisel gelişim uygulaması. React + TypeScript + Vite + Tailwind. Yayın: [Cloudflare Workers Static Assets](https://the-becoming.sudeyldrm04.workers.dev/). İsteğe bağlı Supabase e-posta/şifre hesabı ve cihazlar arası eşitleme. Ayrı backend veya ücretli servis gerekmez.

## Çalıştırma

Node.js 22 kullan. `.env.example` dosyasını `.env.local` olarak kopyala. Hesapsız yerel alan için Supabase yapılandırması zorunlu değildir.

```sh
npm ci
npm run dev
```

Tanıtımın altındaki yaprak → giriş, şifre yenileme veya bu cihazda hesap olmadan devam et. Yeni hesaplar Supabase Authentication → Users üzerinden açılır; public signup kapalıdır. Oturum tarayıcıda kalır. Çıkış yerel kayıtları silmez.

## Veri ve eşitleme

- `becoming.v1`: eski / hesapsız LocalStorage kaynağı. Kaynak ilk girişte silinmez veya kendiliğinden yüklenmez.
- `becoming.cloud.v1.<user-id>`: hesaba ayrılmış çalışma alanı, ortak sunucu sürümü, bekleyen yazma kimliği, silme yolları ve son eşitleme zamanı.
- IndexedDB `becoming-recovery-v1`: içe aktarma, sıfırlama, ilk aktarım ve çakışma çözümü öncesi kurtarma kopyaları. IndexedDB kullanılamıyorsa LocalStorage'a yazılır; iki yöntem de başarısızsa değiştirme durur.
- Yerel değişiklikler anında saklanır. Geri bağlantıda, görünür sekmede 15 saniyelik kontrolle ve Veriler & ayarlar → Şimdi eşitle ile senkronizasyon yapılır. Hatalarda artan bekleme süresi 5 dakikaya kadar çıkar. Tarayıcı kapalıyken arka planda eşitleme iddiası yoktur.
- Ortak ataya göre üç yönlü birleştirme; bağımsız alanlar ve alışkanlık tarihleri birleşir. Silme/düzenleme ve aynı alan çakışmaları seçim bekler. İki sürüm kurtarma kopyasına alınmadan seçim uygulanmaz. Kimlikler ve sunucu işlem makbuzları tekrarları önler.
- Aynı cihazdaki başka sekmenin kaydı algılanırsa üzerine yazmak yerine eşitleme durur: görünür uyarıya göre JSON indirip yenile.
- JSON içe/dışa aktarma korunur. Ayarlardan kurtarma kopyaları ayrı JSON dosyaları olarak indirilebilir, normal içe aktarma ile geri yüklenir.

Yerel kayıtlar, kurtarma kopyaları ve JSON yedekleri şifrelenmiş değildir. Paylaşılan cihazlarda tarayıcı verilerini koru. Supabase izolasyonu sunucuda RLS ile sağlanır. Harici izleme, video yükleme veya gizli anahtar yoktur. Service worker yalnızca herkese açık uygulama dosyalarını önbelleğe alır; Auth/API yanıtlarını almaz. Çevrimdışı açılış için ilk çevrimiçi ziyaret ve PWA kurulumunun tamamlanması gerekir. Süresi dolan oturumda açıkça seçilen son-hesap önbelleği okunabilir; tekrar bulut erişimi için giriş gerekir.

## Supabase ve Cloudflare

Tam SQL dosyaları, veri modeli eşlemesi, dashboard ayarları, build değişkenleri ve kalan canlı kontroller: [dağıtım rehberi](docs/DEPLOYMENT.md). Uygulanan migration ve mevcut canlı doğrulamalar: [canlı durum](docs/LIVE_SETUP.md).

```dotenv
VITE_SUPABASE_URL=https://wboqnmvmpcjnhacjqwju.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Bu iki değer build sırasında JavaScript'e girer. Cloudflare runtime secret olarak eklemek yeterli değildir; build ortamına ekleyip yeniden build et. Build, publishable formatında olmayan anahtarı reddeder.

```sh
npm run build
# Mevcut Cloudflare hesabında, bu repo kökünden:
npx wrangler deploy
```

`wrangler.jsonc`, yalnızca `dist/` statik varlıkları ve SPA fallback kullanır. Önceki Vercel/Docker dosyaları alternatif olarak korunur; seçili yayın Cloudflare'dir.

## Kontroller

```sh
npm run lint
npm test
npx playwright install chromium
npm run test:browser
npm run build
node scripts/check-supabase.mjs
```

PostgreSQL/PGlite testleri gerçek RLS, anonim engelleme, kullanıcı izolasyonu, sürüm yarışları ve tekrar denemeyi sınar. Production Chromium testleri Supabase istemcisinin kontrollü HTTP yanıtlarıyla login/logout, oturum, şifre yenileme, offline reload/düzenleme, iki cihaz çakışması, ilk aktarım, mobil görünüm, kurtarma ve A4 yazdırmayı sınar. Bunlar gerçek e-posta teslimatı veya canlı kullanıcı oturum testi değildir. Son komut canlı projede yalnızca public yapılandırma ve anonim erişim engelini kontrol eder; kullanıcı notlarını okumaz.

## İçerik ve kaynaklar

1 Ocak–31 Mart 2027: 90 özgün görev; 13. hafta altı gün. Görev/ilerleme/yansımalar, hedefler, alışkanlıklar, günlük, haftalık değerlendirmeler, odak sayacı, gerçek konuları kullanıcı tarafından girilen Bootcamp, ayrı Space Dwarfs, paten/Korece alanları ve Creator Kit korunur. İçerik başlangıcı yaklaşık haftada bir ana gönderidir. UI, çalışma defteri ve A4 kartlar aynı `src/content/dailyTasks.ts` verisini kullanır. Önceki Ocak PDF/Excel dosyaları tamamlanmış 90 günlük paket sayılmaz.

- `src/features/sync/`: sürümlü yerel kayıt, birleştirme, kurtarma ve Supabase transport.
- `src/features/auth/`: tasarımla uyumlu erişilebilir giriş/şifre yenileme.
- `src/types/`, `src/lib/storage.ts`: mevcut veri modeli ve yedek doğrulaması.
- `supabase/migrations/`: tam SQL, RLS, Data API yetkileri ve atomik RPC.
- `scripts/generate-sw.mjs`, `public/`: statik PWA kabuğu.
- [Ürün brief'i](PROJECT_BRIEF.md), [tasarım yönü](docs/INTRO_DESIGN.md).
