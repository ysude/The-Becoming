# Tanıtım sayfası · tasarım v1

## Amaç

İlk ziyaret, kişisel paneli veya notları açmaz. Ziyaretçiye projenin ne olduğunu, 90 günlük ritmini ve farklı yaşam alanlarını anlatır. Giriş, en alttaki küçük yaprak simgesindedir. Bu bir görsel tercih; erişim kontrolünü Supabase Auth ve PostgreSQL RLS sağlar.

## Görsel yön

Sıcak fildişi (#F1EAD9), kâğıt (#FCFBF7), orman yeşili (#284C3A), adaçayı (#849C80), fıstık (#C7D9B8) ve az miktarda altın (#B99A72). Yerel Georgia serif başlıklar; Segoe UI gövde. Harici font veya takip yok.

1. İnce üst başlık: filiz marka işareti, “Yaklaşım / Yolculuk / İçindekiler” bölüm bağlantıları.
2. İki sütunlu hero: “Bir anda başka biri değil. Her gün biraz daha kendin.” Büyük başlık, kısa açıklama, “Hikâyeyi keşfet” bağlantısı. Sağda CSS/SVG ile özgün botanik çizim ve 01 → 90 gün etiketi. Sahte kullanıcı verisi yok.
3. Bilgi şeridi: 90 gün / 13 tema / tek bir kişisel yolculuk. Bunlar başarı değil, program kapsamı.
4. Yaklaşım: minimum adım, gerçek hayatla denge, yargısız devam için üç kart.
5. Alanlar: kariyer & oyun geliştirme, hareket & paten, dil & merak, günlük & yaratıcı üretim. Kişisel takım, okul veya ders kayıtları herkese açık gösterilmez.
6. Yolculuk: tohum → filiz → köklenme → yeni başlangıç; tarih 1 Ocak–31 Mart 2027.
7. Yeşil kapanış bandı, sade footer. Footer yaprağı gerçek, etiketli bir düğme; giriş modalını açar. Giriş sonrası kişisel panel ayrı görünür.

## Ekran boyutları ve erişilebilirlik

Telefon: tek sütun, akışa giren çizim, kaydırılabilir olmayan menü, 44px etkileşim hedefleri. Tablet: iki sütun kartlar. Masaüstü: en fazla 1200px içerik, rahat boşluklar. Klavye odağı görünür; sayfa içi bağlantılar, atlama bağlantısı, modal odak yönetimi, Escape ile kapanış, azaltılmış hareket desteği.

## Giriş ve veri akışı

E-posta / şifre ile yalnızca yönetici tarafından önceden açılmış hesap. Herkese açık kayıt formu yok. Yapılandırma eksikse sahte giriş yapılmaz. Eski yerel veriler otomatik buluta gönderilmez; ilk girişte açıkça seçilir. Cihazlar arası sürüm çakışmasında sessiz üzerine yazma yapılmaz.
