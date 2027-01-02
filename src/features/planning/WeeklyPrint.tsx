import type { AppState } from "../../types";
import { formatDate } from "../../lib/dates";
import { actionsForDate, actionNotes, actionStatus, areaLabels } from "./model";
import { dayNames, planningDay, weekDates } from "./calendar";

export default function WeeklyPrint({
  state,
  start,
  kind,
}: {
  state: AppState;
  start: string;
  kind: "cards" | "workbook";
}) {
  const context = planningDay(start)!;
  const week = state.weekPlans[start];
  const cycle = state.cyclePlans[context.cycle.id];
  return (
    <div className={`planning-print planning-${kind}`}>
      {kind === "workbook" && (
        <section className="planning-sheet">
          <p className="eyebrow">THE BECOMING · HAFTALIK ÇALIŞMA DEFTERİ</p>
          <h1>
            Q{context.cycle.number} · Hafta {context.week}
          </h1>
          <p>
            {formatDate(start)} – {formatDate(weekDates(start)[6])}
          </p>
          <h2>Bu haftanın odağı</h2>
          <p className="print-writing">{week?.focus}</p>
          <h2>Haftanın çıktıları</h2>
          <p className="print-writing">{week?.outcomes}</p>
          <h2>Dönemin sonuçları / kanıtı</h2>
          <p className="print-writing">
            {cycle?.outcomes}
            {"\n"}
            {cycle?.evidence}
          </p>
          <h2>Haftalık değerlendirme</h2>
          <p className="print-writing">{week?.review}</p>
          {context.review && (
            <>
              <h2>Döngü değerlendirmesi & sonraki üç öncelik</h2>
              <p className="print-writing">
                {cycle?.review}
                {"\n"}
                {cycle?.nextPriorities}
              </p>
            </>
          )}
        </section>
      )}
      {weekDates(start).map((date, i) => (
        <section className="planning-sheet" key={date}>
          <p className="eyebrow">
            THE BECOMING · Q{context.cycle.number} / HAFTA {context.week}
          </p>
          <h2>
            {dayNames[i]} · {formatDate(date)}
          </h2>
          <p>
            {context.review
              ? "Değerlendirme & sonraki döngüyü planlama"
              : "Günün planı · kendi ritminde"}
          </p>
          {actionsForDate(state, date).map((action) => (
            <article className="print-action" key={action.id}>
              <h3>
                {actionStatus(state, action) === "done"
                  ? "[x]"
                  : actionStatus(state, action) === "skipped"
                    ? "[-]"
                    : "[ ]"}{" "}
                {action.time || "Esnek"} · {action.title}
              </h3>
              <p>
                {areaLabels[action.area]} · {action.minutes} dk ·{" "}
                {action.instruction}
              </p>
              {kind === "cards" && <p>Minimum: {action.minimum}</p>}
              {kind === "workbook" && (
                <p className="print-action-note">
                  {actionNotes(state, action) || "Gözlem / çıktı / klip:"}
                </p>
              )}
            </article>
          ))}
          {kind === "workbook" && (
            <>
              <h3>Günlüğüm · ne yaptım, ne öğrendim?</h3>
              <p className="print-writing">{state.journal[date]}</p>
            </>
          )}
        </section>
      ))}
    </div>
  );
}
