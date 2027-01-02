# The Becoming Project · 2027 Green Edition

Türkçe, mobil uyumlu, yerel öncelikli kişisel gelişim uygulaması: yıl içinde dört planlama döngüsü, haftalık çizelge, günlük aksiyonlar ve korunmuş 90 günlük yolculuk. React + TypeScript + Vite + Tailwind. Mevcut yayın adresi: [Cloudflare Workers Static Assets](https://the-becoming.ysude.workers.dev/). Yerel değişiklikler ayrıca dağıtılana kadar yayına yansımaz. İsteğe bağlı Supabase e-posta/şifre hesabı ve cihazlar arası eşitleme. Ayrı backend veya ücretli servis gerekmez.

## Döngü & haftalık plan

Genel bakış → **Haftamı aç** veya menü → **Döngü & haftalık plan**. Dört dönem de pazartesi başlar ve tam 91 gündür. Son dönem yıl sınırını aşar.

| Dönem              | Çalışma (12 hafta)      | Değerlendirme / sonraki plan (13. hafta) |
| ------------------ | ----------------------- | ---------------------------------------- |
| Q1 · Foundation    | 4 Ocak–28 Mart 2027     | 29 Mart–4 Nisan 2027                     |
| Q2 · Acquisition   | 5 Nisan–27 Haziran 2027 | 28 Haziran–4 Temmuz 2027                 |
| Q3 · Consolidation | 5 Temmuz–26 Eylül 2027  | 27 Eylül–3 Ekim 2027                     |
| Q4 · Performance   | 4 Ekim–26 Aralık 2027   | 27 Aralık 2027–2 Ocak 2028               |

- Yıllık döngüler: PDF’ten gelen paten hedefleri, dönem sonuçları/kanıtları ve sonraki üç öncelik. 1–4. haftalar teknik/uyum, 5–8 gelişim, 9–12 pekiştirme/ölçüm.
- Haftalık plan: yedi günün aksiyonları, planlanan süre, tamamlanma/ara verme, kişisel antrenman ve eğitmenlik yükünün ayrı toplamları; haftalık odak, çıktılar ve değerlendirme.
- Günün aksiyonları: işaretleme, tek güne özel saat/içerik düzenleme, not/klip, özel aksiyon ekleme, kaldırma/geri alma ve günlük. Buz için iki saat seçeneği ayrı ayrı seçilebilir.
- Haftalık şablon: salı/cuma 80 dk bireysel buz, çarşamba 80 dk ve pazar 2 × 40 dk eğitmenlik; günlük esneme, haftada iki gün kuvvet. Kuvvet için pazartesi/perşembe 30 dk, esneme için 10 dk başlangıç önerisidir. Gün/saat/süre, son tekrar tarihi, alan ve 13. haftaya dahil etme düzenlenebilir. Şablon tüm yılın tekrarlarını etkiler; tek güne özel düzenleme önceliklidir.
- 13. haftada bireysel buz ve kuvvet varsayılan olarak kapanır; günlük değerlendirme/sonraki plan görevleri görünür. Eğitmenlik ve sabit dersler ayrıca doğrulanır. Yoğun teknik çalışma otomatik yazılmaz.
- Bootcamp’in mevcut oturum/istisna/katılım verisi kullanılır; ders konusu uydurulmaz. Korece işaretleri mevcut alışkanlıkla ortaktır. Space Dwarfs varsayılan çalışma taslağı prototip hedefine (15 Mayıs) kadar sürer. İçerik taslağı çalışma haftalarında bir ana gönderidir.
- Haftalık çıktı: aynı tarihli aksiyon verisinden 7 A4 günlük kart veya haftalık defter (kapak/hafta + 7 gün); tarayıcıdan PDF/yazdır. Uzun kişisel notlar gerektiğinde ek sayfaya akar.

Yeni planlama alanları aynı v1 yedek dosyasına eklenir. Eski JSON dosyaları tarihleri ve notları korunarak açılır, eksik planlama alanları varsayılan değerlerle tamamlanır. Planlama kayıtları mevcut yerel kayıt ve isteğe bağlı eşitleme katmanını kullanır; yeni SQL şeması gerekmez. Yıl sonu günlüğü 2 Ocak 2028’e kadar desteklenir.

Yeni planlama içeriğinin tek kaynağı `src/features/planning/model.ts` içindeki `actionsForDate` fonksiyonudur. Orijinal 90 günlük görevler kendi tarihleriyle bu plana bağlanır; 13. haftalarda değerlendirme görevleri önceliklidir. Ocak–Mart görevlerinin not ve tamamlanma durumu eski yolculukla ortaktır. Eski 90 günün tam defteri/kartları ayrı menüde korunur.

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
