import type { Routine } from "./types";

// User-supplied skating PDF, pages 2–8. Dates follow the user's Jan 4 correction.
// Goal values are intentions, not achieved results or exercise prescriptions.
export const skatingTargets = [
  {
    jumps: "Single jump istikrarı; Lutz öğrenimi; Axel teknik hazırlığı.",
    spins: "Upright 8–10 · backspin 4–6 · sit 2–3 · camel 1–2 tur.",
    skills:
      "İleri power pulls 8–10, geri 4–6 / ayak; edge kontrolü; twizzle hazırlığı, bracket ve rocker başlangıcı.",
    ice: "40 dk jumps · 45 dk spins · 50 dk skills/pulls · 15 dk ısınma",
  },
  {
    jumps:
      "Single ve kombinasyonları stabilize etme; antrenör onayıyla Axel denemeleri; 2S / 2T hazırlığı.",
    spins:
      "Upright 10–12 · backspin 5–7 · sit 3–5 · camel 2–3 tur; temel change-foot.",
    skills:
      "İleri pulls 12–16, geri 8–12 / ayak; hız üretme; iki ayakta 1 tur twizzle; counter ve choctaw başlangıcı.",
    ice: "55 dk jumps · 45 dk spins · 35 dk skills/pulls · 15 dk ısınma",
  },
  {
    jumps:
      "İlk temiz Axel inişleri ve tutarlılık; antrenör onayıyla 2S, hazırlığa göre 2T denemeleri.",
    spins:
      "Upright 12–15 · backspin 7–9 · sit 5–6 · camel 3–5 tur; combination ve stabil change-foot.",
    skills:
      "İleri pulls 20, geri 16–20 / ayak; derin edge ve hız kontrolü; 2 tur twizzle, kısa step sequence.",
    ice: "60 dk jumps · 40 dk spins · 35 dk skills/pulls · 15 dk ısınma",
  },
  {
    jumps:
      "Axel tutarlılığı; 2S / 2T temiz iniş hedefi; akıcı single kombinasyonları. Double Loop hazırlığı isteğe bağlı.",
    spins:
      "Upright 12–15+ · backspin 8–10 · sit 6–8 · camel 4–6 tur; temiz change-foot ve combo.",
    skills:
      "Her iki ayakta pist boyunca ileri/geri power pulls; 2–3 tur twizzle; kontrollü ileri dönüşler ve akıcı step sequence.",
    ice: "55 dk jumps · 40 dk spins · 40 dk skills/pulls · 15 dk ısınma",
  },
];

export const emptyCyclePlan = () => ({
  outcomes: "",
  evidence: "",
  review: "",
  nextPriorities: "",
});
export const emptyWeekPlan = () => ({ focus: "", outcomes: "", review: "" });
export function defaultRoutines(): Record<string, Routine> {
  const seeds: (Omit<Routine, "enabled" | "until" | "category"> & {
    category?: Routine["category"];
  })[] = [
    {
      id: "korean",
      title: "Korece · mevcut ders",
      instruction:
        "Mevcut kursundaki ders veya tekrarını yap; öğrendiğin bir şeyi kaydet. Süre bir planlama önerisidir.",
      area: "korean",
      weekdays: [0, 1, 2, 3, 4, 5, 6],
      time: "14:00",
      minutes: 15,
      reviewWeek: true,
    },
    {
      id: "ice-tue",
      title: "Bireysel buz · 2 × 40 dk",
      instruction:
        "Salı sabahı iki seans. Saat seçenekleri 09:50–11:10 veya 10:30–11:50. Antrenörünle belirlediğin içeriği çalış; bir element gözlemi ve istersen klip bağlantısı kaydet.",
      area: "skating",
      weekdays: [1],
      time: "09:50–11:10",
      minutes: 80,
      reviewWeek: false,
      category: "training",
    },
    {
      id: "ice-fri",
      title: "Bireysel buz · 2 × 40 dk",
      instruction:
        "Cuma sabahı iki seans. Saat seçenekleri 09:50–11:10 veya 10:30–11:50. Antrenörünle belirlediğin içeriği çalış; spin turu, edge veya kontrol gözlemini kaydet.",
      area: "skating",
      weekdays: [4],
      time: "09:50–11:10",
      minutes: 80,
      reviewWeek: false,
      category: "training",
    },
    {
      id: "teach-wed",
      title: "Eğitmenlik · çarşamba",
      instruction:
        "Eğitmenlik bloğu. Kişisel buz antrenmanından ayrı takip edilir; haftalık toplam yüküne dahildir.",
      area: "skating",
      weekdays: [2],
      time: "21:25–22:45",
      minutes: 80,
      reviewWeek: true,
      category: "teaching",
    },
    {
      id: "teach-sun-1",
      title: "Eğitmenlik · pazar 1",
      instruction:
        "İlk eğitmenlik seansı. Kendi bireysel antrenman sürene dahil etme.",
      area: "skating",
      weekdays: [6],
      time: "09:25–10:05",
      minutes: 40,
      reviewWeek: true,
      category: "teaching",
    },
    {
      id: "teach-sun-2",
      title: "Eğitmenlik · pazar 2",
      instruction:
        "İkinci eğitmenlik seansı. İki seans arasındaki boşluk ayrıca planlanabilir.",
      area: "skating",
      weekdays: [6],
      time: "11:40–12:20",
      minutes: 40,
      reviewWeek: true,
      category: "teaching",
    },
    {
      id: "strength",
      title: "Off-ice · kuvvet",
      instruction:
        "Haftada iki gün; pazartesi/perşembe ve 30 dakika başlangıç taslağıdır. Eğitmeninle belirlediğin programı uygula; gün ve süreyi düzenle.",
      area: "skating",
      weekdays: [0, 3],
      time: "",
      minutes: 30,
      reviewWeek: false,
      category: "training",
    },
    {
      id: "stretch",
      title: "Günlük esneme",
      instruction:
        "Kendi esneme rutinine yer ayır. 10 dakika planlama taslağıdır; süreyi ihtiyacına göre değiştir. Değerlendirme haftasında hafif tut.",
      area: "skating",
      weekdays: [0, 1, 2, 3, 4, 5, 6],
      time: "",
      minutes: 10,
      reviewWeek: true,
      category: "training",
    },
    {
      id: "space",
      title: "Space Dwarfs · küçük teslim",
      instruction:
        "Takımınla doğruladığın sıradaki işi seç; test edilebilir bir çıktı veya engel notu kaydet. Prototip hedefi 15 Mayıs; bootcamp çalışmasından ayrı takip et.",
      area: "space-dwarfs",
      weekdays: [1, 4],
      time: "",
      minutes: 45,
      reviewWeek: false,
    },
    {
      id: "school",
      title: "Okul / kariyer · öncelikli iş",
      instruction:
        "Gerçek teslim ve ders takvimine bak; haftalık önceliğinden bir küçük adımı tamamla ve çıktını kaydet.",
      area: "career",
      weekdays: [3],
      time: "",
      minutes: 30,
      reviewWeek: false,
    },
    {
      id: "capture",
      title: "Creator · gerçek hayattan bir iz",
      instruction:
        "Bu haftaki çalışmandan bir klibi veya fikri seç; neyi anlattığını tek cümleyle yaz.",
      area: "content",
      weekdays: [2],
      time: "",
      minutes: 10,
      reviewWeek: false,
    },
    {
      id: "post",
      title: "Creator · haftanın ana gönderisi",
      instruction:
        "Gerçek ilerlemenden bir ana gönderiyi hazırla veya paylaş. Varsayılan ritim haftada bir; paylaşım otomatik yapılmaz.",
      area: "content",
      weekdays: [6],
      time: "",
      minutes: 30,
      reviewWeek: false,
    },
  ];
  return Object.fromEntries(
    seeds.map((r) => [
      r.id,
      {
        ...r,
        category: r.category || "life",
        enabled: true,
        until: r.id === "space" ? "2027-05-15" : "2028-01-02",
      },
    ]),
  );
}

export const dailyPractice = [
  [
    "Haftanın yönünü seç",
    "Bu haftanın ölçülebilir bir çıktısını ve onu yapacağın günleri belirle. Sabit oturumları kontrol et.",
    "Tek bir sonuç yaz.",
  ],
  [
    "Bir gözlemi kanıta dönüştür",
    "Bugünkü çalışmandan bir gözlemi, küçük çıktıyı veya video bağlantısını kaydet. Sıradaki denemede neyi değiştireceğini yaz.",
    "Bir gözlem kaydet.",
  ],
  [
    "Çalışma yükünü dengele",
    "Haftanın kalan yükünü kontrol et. Fazla gelen bir işi azalt veya gününü değiştir; dinlenme için alan bırak.",
    "Bir yükü azalt.",
  ],
  [
    "Bir geri bildirimi uygula",
    "Ders, takım veya antrenör geri bildiriminden bir düzeltmeyi seç. İlgili çalışma için tek sonraki adımı yaz.",
    "Bir düzeltme seç.",
  ],
  [
    "Küçük bir işi kapat",
    "Bu haftanın önceliğindeki küçük bir işi bitir veya engelini açıkça yaz. Bir sonraki adımı takvimde yerine koy.",
    "Bir engeli veya çıktıyı yaz.",
  ],
  [
    "Öğrendiğini görünür kıl",
    "Bugünkü ders veya çalışmadan bir notu toparla. Gerçek kavramları, bir soruyu ve küçük bir uygulama fikrini kaydet.",
    "Bir soru kaydet.",
  ],
  [
    "Haftayı değerlendir",
    "Ne planladın, ne yaptın, ne zorladı? Haftalık değerlendirmene bir kazanım ve sonraki haftanın tek önceliğini yaz.",
    "Bir kazanım ve bir öncelik yaz.",
  ],
];
export const reviewPractice = [
  [
    "Döngünün kanıtlarını topla",
    "Son 12 haftanın notlarını, çıktıları ve kliplerini tek yerde listele. Bu hafta değerlendirme ve sonraki plan için alan aç.",
    "Üç kanıt seç.",
  ],
  [
    "Teknik ilerlemeyi gözle",
    "Mevcut videoları karşılaştır: element tutarlılığı, spin ortalama/maksimum turu, pulls hızı ve kontrolü. Yeni yoğun test eklemeden gözlemlerini yaz.",
    "Bir klibi karşılaştır.",
  ],
  [
    "Tüm alanlara bak",
    "Bootcamp, Space Dwarfs, okul, Korece, içerik ve kişisel hedeflerde ne değişti? Tamamlananlar ve açık kalanlar için kısa bir envanter çıkar.",
    "İki alanı değerlendir.",
  ],
  [
    "Sürdürülebilirliği değerlendir",
    "Antrenman, eğitmenlik ve ders yükü haftaya sığdı mı? Azaltmak, bırakmak veya korumak istediğin bir şeyi seç.",
    "Azaltacağın bir şeyi yaz.",
  ],
  [
    "Sonraki üç sonucu seç",
    "Sonraki döngü için en fazla üç ölçülebilir sonuç yaz. Her birine başlangıç noktası ve kanıt ekle; karşılanmayan hedefi otomatik borç yapma.",
    "Tek bir sonuç taslağı yaz.",
  ],
  [
    "Sonraki haftayı yerleştir",
    "Sabit yükümlülükleri kontrol et; üç önceliğin için gerçekçi çalışma alanları ve dinlenme aralıkları ayır. Gerekirse haftalık şablonu değiştir.",
    "Bir çalışma aralığı seç.",
  ],
  [
    "Döngüyü kapat",
    "Dönem değerlendirmesini ve sonraki önceliklerini kaydet. Bir sonraki döngünün ilk haftasını aç ve ilk küçük adımı belirle.",
    "İlk adımı seç.",
  ],
];
