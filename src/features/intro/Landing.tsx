import {
  ArrowDown,
  ArrowUpRight,
  Leaf,
  Sprout,
  Compass,
  NotebookPen,
  Footprints,
  Orbit,
  Languages,
  Check,
} from "lucide-react";
import "./intro.css";
export default function Landing({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="intro">
      <a className="skip-link" href="#intro-main">
        İçeriğe geç
      </a>
      <header className="intro-nav">
        <a className="intro-brand" href="#top">
          <Sprout size={28} />
          <span>
            the becoming<small>P R O J E C T</small>
          </span>
        </a>
        <nav aria-label="Tanıtım bölümleri">
          <a href="#yaklasim">Yaklaşım</a>
          <a href="#yolculuk">Yolculuk</a>
          <a href="#icindekiler">
            İçindekiler <ArrowUpRight size={14} />
          </a>
        </nav>
      </header>
      <main id="intro-main" className="intro-main">
        <section id="top" className="intro-hero">
          <div className="intro-hero-copy">
            <p className="intro-kicker">
              <span /> 2027 · KENDİ RİTMİNDE DÖRT MEVSİM
            </p>
            <h1>
              Bir anda
              <br />
              başka biri değil.
              <br />
              <em>
                Her gün biraz
                <br />
                daha kendin.
              </em>
            </h1>
            <p className="intro-lead">
              Büyük hedeflerle gerçek hayatın arasına, küçük ve anlamlı adımlar
              koyan bir gelişim yolculuğu. Dört döngü, haftalık planlar ve her
              gün için küçük aksiyonlar.
            </p>
            <a className="intro-cta" href="#yaklasim">
              Hikâyeyi keşfet <ArrowDown size={17} />
            </a>
            <p className="intro-date">
              4 OCAK 2027 — 2 OCAK 2028 · 12 + 1 HAFTA
            </p>
          </div>
          <div
            className="botanical-card"
            aria-label="Tohumdan filize uzanan yolculuğu anlatan botanik çizim"
            role="img"
          >
            <div className="botanical-circle" />
            <div className="botanical-circle inner" />
            <svg viewBox="0 0 400 480" fill="none" aria-hidden="true">
              <path
                d="M198 406C218 351 165 296 201 237C230 189 189 139 213 78"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M201 237C127 236 101 191 111 140C165 151 200 179 201 237Z"
                fill="#849C80"
                fillOpacity=".27"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M207 174C266 175 300 126 289 85C242 93 211 119 207 174Z"
                fill="#C7D9B8"
                fillOpacity=".24"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M191 325C137 330 106 298 98 258C144 255 181 278 191 325Z"
                fill="#849C80"
                fillOpacity=".3"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M199 290C256 289 288 256 286 211C242 214 201 242 199 290Z"
                fill="#C7D9B8"
                fillOpacity=".19"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M213 78C177 57 182 30 196 14C216 36 227 52 213 78Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M139 410Q199 392 261 410M151 423Q198 409 249 423"
                stroke="currentColor"
                strokeOpacity=".5"
              />
              <path
                d="M198 405L173 445M198 405L208 451M198 405L231 434"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity=".5"
              />
            </svg>
            <span className="botanical-top">THE ART OF BECOMING</span>
            <span className="botanical-side">YAVAŞÇA. KÖK SALARAK.</span>
            <div className="botanical-bottom">
              <span>
                01 <i>→</i> 52
              </span>
              <span>
                Her küçük adım,
                <br />
                bir iz bırakır.
              </span>
            </div>
            <span className="botanical-seal">
              <Leaf size={18} />
            </span>
          </div>
        </section>
        <div className="intro-facts">
          <p>
            <strong>4</strong>
            <span>dönemlik bir yıl</span>
          </p>
          <p>
            <strong>12 + 1</strong>
            <span>çalışma & değerlendirme</span>
          </p>
          <p>
            <Sprout size={30} />
            <span>
              Sana ait
              <br />
              <b>tek bir yolculuk</b>
            </span>
          </p>
          <span className="facts-note">
            Bir bitiş çizgisinden çok,
            <br />
            kendine dönme alışkanlığı.
          </span>
        </div>
        <section className="intro-section" id="yaklasim">
          <div className="intro-section-heading">
            <p className="intro-kicker">01 / YAKLAŞIM</p>
            <h2>
              Daha fazlasını yapmak değil,
              <br />
              <em>anlamlı olana yer açmak.</em>
            </h2>
            <p>
              The Becoming Project; üretmeyi, öğrenmeyi ve dinlenmeyi aynı
              hayatın parçaları olarak görür. Mükemmel bir takvim yerine,
              sürdürebileceğin bir ritim önerir.
            </p>
          </div>
          <div className="intro-principles">
            {[
              {
                Icon: Leaf,
                title: "Küçük başla.",
                text: "Enerjin azsa minimum adımı seç. Beş dakikalık bir başlangıç da yolculuğun bir parçası.",
              },
              {
                Icon: Compass,
                title: "Kendi ritmini bul.",
                text: "Kariyer, hareket, dil, yaratıcılık ve dinlenme. Tek bir alan değil, hayatının bütünü.",
              },
              {
                Icon: NotebookPen,
                title: "İz bırak, devam et.",
                text: "Bir gözlem, bir karar, kısa bir not. Kaçırılan bir gün borç değil; yeniden başlamak için alan.",
              },
            ].map(({ Icon, title, text }, i) => (
              <article key={title}>
                <span className="principle-number">0{i + 1}</span>
                <Icon size={25} strokeWidth={1.3} />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="intro-areas intro-section" id="icindekiler">
          <div>
            <p className="intro-kicker">02 / İÇİNDEKİLER</p>
            <h2>
              Hayat tek bir
              <br />
              <em>hedeften ibaret değil.</em>
            </h2>
            <p>
              Birbiriyle yarışan yapılacaklar listeleri yerine, birbirine alan
              açan gelişim alanları.
            </p>
            <div className="intro-includes">
              <span>
                <Check size={14} /> Günlük adımlar & alışkanlıklar
              </span>
              <span>
                <Check size={14} /> Hedefler & haftalık değerlendirmeler
              </span>
              <span>
                <Check size={14} /> Çalışma defteri & 90 günlük kartlar
              </span>
            </div>
          </div>
          <div className="intro-area-grid">
            {[
              {
                Icon: Orbit,
                title: "Öğren & üret",
                text: "Oyun geliştirme, kariyer ve projeler için somut adımlar.",
              },
              {
                Icon: Footprints,
                title: "Hareket et & gözlemle",
                text: "Paten pratiği, küçük gözlemler ve kendi gelişim izin.",
              },
              {
                Icon: Languages,
                title: "Merak et & keşfet",
                text: "Dil öğrenimine ve yeni bakışlara düzenli bir alan.",
              },
              {
                Icon: NotebookPen,
                title: "Yaz & paylaş",
                text: "Kişisel günlük, gerçek deneyimler ve sürdürülebilir içerik üretimi.",
              },
            ].map(({ Icon, title, text }) => (
              <article key={title}>
                <Icon size={24} strokeWidth={1.3} />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="intro-section" id="yolculuk">
          <div className="intro-section-heading">
            <p className="intro-kicker">03 / YOLCULUK</p>
            <h2>
              Değişim bir günde olmaz.
              <br />
              <em>Ama bir gün başlar.</em>
            </h2>
            <p>
              4 Ocak’tan başlayarak dört kez: 12 hafta çalışma, bir hafta durup
              değerlendirme ve sonraki dönemi planlama. Yıldan haftaya, haftadan
              bugünün aksiyonlarına. İlk 90 günlük kişisel gelişim yolculuğun da
              kendi tarihleriyle burada.
            </p>
          </div>
          <ol className="intro-seasons">
            {[
              ["01", "Tohum", "Neredeyim? Neye yer açmak istiyorum?"],
              ["02", "Filiz", "Küçük davranışlardan kendi ritmime."],
              ["03", "Köklenme", "Gerçek deneyimler, görünür emek."],
              [
                "04",
                "Yeni başlangıç",
                "Öğrendiklerimi bir sonraki mevsime taşıyorum.",
              ],
            ].map(([n, title, text]) => (
              <li key={n}>
                <span>{n}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="intro-closing">
          <Leaf size={27} strokeWidth={1} />
          <p className="intro-kicker">HER GÜN, BİRAZ DAHA SEN.</p>
          <h2>
            Çiçek açmak için
            <br />
            <em>acele etmene gerek yok.</em>
          </h2>
          <p>
            Bu, kendini geride bırakmanın değil,
            <br />
            kendine biraz daha yaklaşmanın hikâyesi.
          </p>
          <a href="#top">
            Başa dön <ArrowUpRight size={15} />
          </a>
        </section>
      </main>
      <footer className="intro-footer">
        <span>
          THE BECOMING PROJECT <small>2027 · GREEN EDITION</small>
        </span>
        <p>Küçük adımlar. Sana ait bir yolculuk.</p>
        <button
          className="private-entry"
          onClick={onEnter}
          aria-label="Kişisel alana giriş"
          title="Kişisel alan"
        >
          <Leaf size={21} strokeWidth={1.4} />
        </button>
      </footer>
    </div>
  );
}
