# The Becoming Project · 2027 Green Edition

Türkçe, mobil uyumlu 90 günlük kişisel gelişim uygulaması. React + TypeScript + Vite + Tailwind; Supabase Auth/PostgreSQL ile hesap ve cihazlar arası senkronizasyon; Vercel dağıtımı ve alternatif Docker imajı.

## Yerelde çalıştır

Node.js 22 gerekir.

```sh
npm ci
# .env.example dosyasını .env.local olarak kopyalayıp public Supabase değerlerini ekle.
npm run dev
```

İlk sayfa projeyi anlatan intro'dur. En alttaki küçük yaprak simgesi giriş penceresini açar. Supabase yapılandırması yokken intro çalışır, giriş açıkça kapalıdır; sahte oturum veya kimlik doğrulamayı atlayan panel yolu yoktur. Hesap, Supabase kullanıcı yönetiminden önceden oluşturulur.

## Tasarım ve yayınlama

- [Intro tasarım yönü](docs/INTRO_DESIGN.md)
- [Supabase, Vercel ve Docker kurulum rehberi](docs/DEPLOYMENT.md)
- [Ürün brief'i](PROJECT_BRIEF.md)

```sh
npm run lint
npm test
npm run build
```

`dist/` Vercel'in sunacağı statik çıktıdır. `vercel.json` hazırdır. Canlı giriş ve eşitleme için kendi Supabase projenin yapılandırılması gerekir. Secret/service-role anahtarı, parola veya özel JSON yedeği repoya eklenmez. İki VITE_ değişkeni yalnızca public proje URL'si ve publishable anahtardır.

## Docker

Docker Engine açıkken aynı iki public değişkeni `.env` dosyasına ekle ve çalıştır:

```sh
docker compose up --build -d
```

Adres: http://localhost:8080. Root olmayan Nginx, read-only dosya sistemi ve `/health` kontrolü kullanılır. Veritabanı seçilen mimaride yönetilen Supabase hizmetidir; konteynerin içinde değildir. Vercel statik dosyaları sunar, Docker imajı Vercel'e yüklenmez.

## İçerik ve modüller

1 Ocak–31 Mart 2027 arasında tam 90 özgün görev, 13 tema ve altı günlük son hafta. Günlük minimum/standart/derin odak seçimi, tamamlandı/ara verildi durumu, kanıt notları ve yansımalar. Üç çeyreklik hedef, düzenlenebilir alışkanlıklar, günlük araması, haftalık değerlendirmeler, 25/50/90 dakikalık odak sayacı.

Bootcamp: Pazartesi/Cumartesi 18:00–21:00, 4 Ocak–20 Mayıs planlanan oturumları; iptal, ek oturum ve saat değişiklikleri. Konu, katılım ve başarılar uydurulmaz. Space Dwarfs ayrı kilometre taşı/öncelik/engel kayıtlarıyla, 15 Mayıs prototip hedefiyle izlenir. Paten gözlem/efor/klip kayıtları ve mevcut Korece kurs takibi ayrıdır.

Creator Kit: dört içerik sütunu, aranabilir fikir/klip envanteri, hook/anlatı/çekim/CTA/açıklama, tarih ve yayın aşamaları. Başlangıç ritmi haftada yaklaşık bir ana gönderi.

## Veri ve gizlilik

Hesap başına sürümlü JSON çalışma alanı; PostgreSQL RLS ile kullanıcı izolasyonu. Cihazda kullanıcı kimliğine göre ayrılmış yerel önbellek. Otomatik kayıt, çevrimdışı bekleyen düzenlemeler, yeniden bağlantıda eşitleme ve çakışma seçimi. Sessiz üzerine yazma ve otomatik çoklu kullanıcı birleştirme yapılmaz.

İlk girişte eski `becoming.v1` verisi kendiliğinden buluta gönderilmez; taşımayı seçersin. Başka adrese taşınırken önce eski sürümden JSON dışa aktar, yeni panelde içe aktar. İçe aktarma ve sıfırlama bulut hesabını da değiştirir. Çıkış oturumu kapatır ama kullanıcıya ait yerel cache'i silmez. Paylaşılan cihazlarda tarayıcı verilerine dikkat et. Yedekler ve cache şifrelenmiş değildir. Takip script'i veya harici font yoktur.

## Yazdırma

Panelde Yazdırılabilirler → 90 günlük kart / Tam çalışma defteri → Yazdır / PDF kaydet. A4, %100 ölçek ve kapalı tarayıcı üst/alt bilgileri önerilir. Kartlar iki/sayfa, boş defter kapak + 90 gün + 13 haftalık değerlendirmeden oluşur; uzun notlar ek sayfa oluşturabilir. Önizleme ve çıktı aynı `dailyTasks` verisini kullanır. Önceden oluşturulmuş PDF sunulmaz. Tam yazıcı sayfalaması önceki sprintte native Chrome erişimi kısıtlandığı için elle kontrol edilmelidir.

## Kaynak düzeni

- `src/features/intro/`: tanıtım sayfası ve responsive tasarım.
- `src/features/auth/`: erişilebilir giriş modalı.
- `src/features/sync/`: cihaz önbelleği, seri kayıt, sürüm kontrolü ve çakışma çözümü.
- `supabase/migrations/`: tablo, RLS politikaları ve atomik kayıt fonksiyonu.
- `src/content/dailyTasks.ts`: dashboard, kartlar ve defter için tek içerik kaynağı.
- `src/app/`: oturum geçişi ve kişisel panel.
- `src/features/printables/`, `focus/`: yazdırma ve odak sayacı.
- `tests/database.test.ts`: gerçek gömülü PostgreSQL ile RLS ve SQL testleri.
- `deploy/`, `Dockerfile`, `compose.yaml`, `vercel.json`: dağıtım.

## Doğrulama ve sınırlar

Testler tarih sınırlarını, 90 özgün görevi, depolama doğrulamasını, iki cihazın senkronizasyonunu, offline kayıtları, sürüm çakışmalarını, RLS kullanıcı izolasyonunu ve anonim erişimin engellenmesini kapsar. PGlite testleri canlı Supabase Auth/HTTP bağlantısını doğrulamaz; bu son kontrol kendi projen bağlandıktan sonra yapılır.

Intro masaüstü, telefon ve tablet boyutlarında; giriş düğmesi/modalı ve Escape davranışı Chrome'da kontrol edilir. Yerel ekran görüntüleri `artifacts/intro-*.jpg` altındadır ve Git'e eklenmez.

Tek sabit 2027 döngüsü; PWA/service worker, gerçek zamanlı ortak düzenleme, uygulama içi şifre sıfırlama veya GitHub API entegrasyonu yoktur. Önceki Ocak PDF/Excel dosyaları tamamlanmış 90 günlük paket sayılmaz; mevcut handoff ZIP'i değiştirilmez.
