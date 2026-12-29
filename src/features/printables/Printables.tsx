import { dailyTasks, weeklyThemes } from "../../content/dailyTasks";
import { formatDate, scheduled } from "../../lib/dates";
import type { AppState } from "../../types";
export default function Printables({
  kind,
  state,
}: {
  kind: "cards" | "workbook";
  state: AppState;
}) {
  return (
    <div className={`print-document ${kind}`}>
      {kind === "workbook" && (
        <section className="print-cover">
          <p>THE BECOMING PROJECT</p>
          <h1>
            Kendine doğru
            <br />
            90 gün.
          </h1>
          <p>1 Ocak — 31 Mart 2027</p>
          <p>Küçük adımlar. Gerçek bir hayat.</p>
          <h2>Bu defteri nasıl kullanmalı?</h2>
          <p>
            Her gün standart veya minimum adımı seç. Kaçan bir gün borç
            değildir. Haftanın sonunda gözlemlerini değerlendir. Kişisel
            notlarını koru; bu çıktı güncel günlük ve yansımalarını içerir.
          </p>
          <h2>Üç niyetim</h2>
          {[0, 1, 2].map((i) => (
            <p className="write-line" key={i}>
              {state.goals[i]?.title || `${i + 1}.`}
            </p>
          ))}
        </section>
      )}
      {dailyTasks.map((t) => (
        <section className="print-day" key={t.day}>
          <p className="eyebrow">THE BECOMING PROJECT · {t.theme}</p>
          <div className="row">
            <span>GÜN {String(t.day).padStart(2, "0")}</span>
            <span>{formatDate(t.date)}</span>
          </div>
          <h2>{t.title}</h2>
          <p>{t.intention}</p>
          <p>{t.instruction}</p>
          <aside>
            <b>En küçük adım · 5–10 dk</b>
            <p>{t.minimumVersion}</p>
          </aside>
          <p>
            {t.estimatedMinutes} dk · Hafta {t.week}
          </p>
          {(state.sessions[t.date]?.extra || scheduled(t.date)) &&
            !state.sessions[t.date]?.cancelled && (
              <p>
                Bootcamp · {state.sessions[t.date]?.time || "18:00–21:00"} ·
                Planlanan oturum; takvimi doğrula. Sonrasında üç kavram, bir
                soru ve küçük bir uygulama fikri kaydet.
              </p>
            )}
          {kind === "workbook" && (
            <>
              <p>
                <b>Kanıtım / kararım</b>
                <br />
                {t.evidencePrompt}
              </p>
              <p className="write-space">{state.days[t.date]?.notes}</p>
              {t.reflectionQuestions.map((q, i) => (
                <div key={q}>
                  <b>{q}</b>
                  <p className="write-space">
                    {state.days[t.date]?.answers[i]}
                  </p>
                </div>
              ))}
              <b>Günlüğüm</b>
              <p className="write-space">{state.journal[t.date]}</p>
              <p>
                □ Minimum &nbsp; □ Standart &nbsp; □ Derin odak &nbsp; □ Ara
                verdim
              </p>
            </>
          )}
        </section>
      ))}
      {kind === "workbook" &&
        weeklyThemes.map((theme, i) => (
          <section className="review-page" key={theme}>
            <p className="eyebrow">
              HAFTA {i + 1} · {Math.min(7, 90 - i * 7)} GÜN
            </p>
            <h2>{theme} · haftalık değerlendirme</h2>
            <p>
              Ne işe yaradı? Neler zorladı? Neyi bırakıyorum? Önümüzdeki
              haftanın tek önceliği ne?
            </p>
            <p className="write-space">{state.reviews[String(i + 1)]}</p>
            <h3>Alan kontrolü</h3>
            <p>
              Bootcamp · Space Dwarfs · okul · paten · Korece · dinlenme ·
              içerik
            </p>
            <p className="write-space" />
            <h3>Sonraki küçük adımım</h3>
            <p className="write-space" />
          </section>
        ))}
    </div>
  );
}
