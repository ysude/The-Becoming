import { useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Printer,
} from "lucide-react";
import type { AppState, Area } from "../../types";
import { Field } from "../../components/Fields";
import { addDays, formatDate, todayLocal } from "../../lib/dates";
import { emptyDay, emptySession } from "../../lib/storage";
import {
  cycles,
  dayNames,
  initialPlanDate,
  PLAN_END,
  PLAN_START,
  planDates,
  planningDay,
  phaseName,
  weekDates,
} from "./calendar";
import { emptyCyclePlan, emptyWeekPlan, skatingTargets } from "./content";
import {
  actionsForDate,
  actionNotes,
  actionStatus,
  areaLabels,
  linkedDailyTask,
  weekSummary,
} from "./model";
import type {
  ActionStatus,
  CyclePlan,
  PlanAction,
  Routine,
  WeekPlan,
} from "./types";
import { validPlanTime } from "./validation";
import WeeklyPrint from "./WeeklyPrint";
import "./planning.css";

type Update = (fn: (state: AppState) => AppState) => void;
const labels = {
  year: "Yıllık döngüler",
  week: "Haftalık plan",
  day: "Günün aksiyonları",
  rhythm: "Haftalık şablon",
  print: "Haftalık çıktı",
};
export default function Planner({
  state,
  update,
  openBootcamp,
  date,
  setDate,
}: {
  state: AppState;
  update: Update;
  openBootcamp: (date: string) => void;
  date: string;
  setDate: (date: string) => void;
}) {
  const [view, setView] = useState<keyof typeof labels>("week");
  const [printKind, setPrintKind] = useState<"cards" | "workbook">("cards");
  const ctx = planningDay(date)!;
  const dates = weekDates(ctx.weekStart);
  const summary = weekSummary(state, ctx.weekStart);
  const cyclePlan = state.cyclePlans[ctx.cycle.id] || emptyCyclePlan();
  const weekPlan = state.weekPlans[ctx.weekStart] || emptyWeekPlan();
  const patchCycle = (patch: Partial<CyclePlan>) =>
    update((s) => ({
      ...s,
      cyclePlans: {
        ...s.cyclePlans,
        [ctx.cycle.id]: {
          ...(s.cyclePlans[ctx.cycle.id] || emptyCyclePlan()),
          ...patch,
        },
      },
    }));
  const patchWeek = (patch: Partial<WeekPlan>) =>
    update((s) => ({
      ...s,
      weekPlans: {
        ...s.weekPlans,
        [ctx.weekStart]: {
          ...(s.weekPlans[ctx.weekStart] || emptyWeekPlan()),
          ...patch,
        },
      },
    }));
  const selectDay = (d: string) => {
    setDate(d);
    setView("day");
  };
  const actions = actionsForDate(state, date);
  const focus = skatingTargets[ctx.cycle.number - 1];
  return (
    <div className="planning-shell">
      <section className="planning-banner">
        <div>
          <p className="eyebrow">2027 · DÖRT DÖNGÜ, KENDİ RİTMİN</p>
          <h2>
            Yılın yönü. Haftanın ritmi.
            <br />
            <em>Bugünün küçük adımları.</em>
          </h2>
          <p>
            12 hafta çalış · 1 hafta değerlendir, dinlen ve sonraki dönemi
            planla.
          </p>
        </div>
        <div className="planning-count">
          <strong>4 × 13</strong>
          <span>hafta · 4 Ocak 2027 başlangıcı</span>
          <span>Son döngü 2 Ocak 2028’de kapanır.</span>
        </div>
      </section>
      <nav className="tabs planning-tabs" aria-label="Planlama görünümleri">
        {Object.entries(labels).map(([key, label]) => (
          <button
            key={key}
            className={view === key ? "active" : ""}
            aria-pressed={view === key}
            onClick={() => setView(key as keyof typeof labels)}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="planning-controls">
        <label className="field">
          <span>Döngü</span>
          <select
            value={ctx.cycle.id}
            onChange={(e) =>
              setDate(cycles.find((c) => c.id === e.target.value)!.start)
            }
          >
            {cycles.map((c) => (
              <option key={c.id} value={c.id}>
                Q{c.number} · {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Döngü haftası</span>
          <select
            value={ctx.week}
            onChange={(e) =>
              setDate(
                addDays(ctx.cycle.start, (Number(e.target.value) - 1) * 7),
              )
            }
          >
            {Array.from({ length: 13 }, (_, i) => (
              <option key={i} value={i + 1}>
                Hafta {i + 1} · {phaseName(i + 1)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Planlanan gün</span>
          <input
            type="date"
            min={PLAN_START}
            max={PLAN_END}
            value={date}
            onChange={(e) => {
              if (planDates.includes(e.target.value)) setDate(e.target.value);
            }}
          />
        </label>
        <button
          onClick={() => {
            setDate(initialPlanDate());
            setView("day");
          }}
        >
          {planDates.includes(todayLocal()) ? "Bugün" : "Başlangıç günü"}
        </button>
      </div>
      <div className="planning-week-heading">
        <button
          aria-label="Önceki planlama haftası"
          disabled={ctx.weekStart === PLAN_START}
          onClick={() => setDate(addDays(ctx.weekStart, -7))}
        >
          <ChevronLeft size={18} />
        </button>
        <div>
          <h2>
            Q{ctx.cycle.number} · Hafta {ctx.week}
          </h2>
          <p>
            {formatDate(ctx.weekStart)} – {formatDate(dates[6])} ·{" "}
            {phaseName(ctx.week)}
          </p>
        </div>
        <button
          aria-label="Sonraki planlama haftası"
          disabled={dates[6] === PLAN_END}
          onClick={() => setDate(addDays(ctx.weekStart, 7))}
        >
          <ChevronRight size={18} />
        </button>
      </div>
      {ctx.review && (
        <aside className="planning-review-banner">
          <b>Bu hafta durup bakma zamanı.</b> Bireysel buz ve kuvvet taslakları
          kapalı; günlük hafif esneme ve eğitmenlik ayrı görünüyor. Sabit
          dersleri doğrula; bir sonraki dönemin üç önceliğini seç.
        </aside>
      )}

      {view === "year" && (
        <>
          <div className="cycle-grid">
            {cycles.map((c) => (
              <button
                key={c.id}
                aria-pressed={ctx.cycle.id === c.id}
                className={`cycle-card ${ctx.cycle.id === c.id ? "selected" : ""}`}
                onClick={() => setDate(c.start)}
              >
                <span className="eyebrow">Q{c.number} · 91 GÜN</span>
                <h3>{c.name}</h3>
                <p>
                  {formatDate(c.start)}
                  <br />
                  {formatDate(c.end)}
                </p>
                <small>
                  Değerlendirme
                  <br />
                  {formatDate(c.reviewStart)} – {formatDate(c.end)}
                </small>
              </button>
            ))}
          </div>
          <section className="panel">
            <p className="eyebrow">Q{ctx.cycle.number} · DÖNEM HEDEFLERİ</p>
            <h2>Bu dönemin görünür sonuçları</h2>
            <p>
              PDF’teki paten hedefleri aşağıda referans. Tüm yaşam alanların
              için en fazla üç ana sonuç ve kanıtını seç.
            </p>
            <div className="two-col">
              <Field
                label="Bu döngünün üç ana sonucu"
                value={cyclePlan.outcomes}
                onChange={(outcomes) => patchCycle({ outcomes })}
                multiline
              />
              <Field
                label="Başlangıç noktası ve başarı kanıtı"
                value={cyclePlan.evidence}
                onChange={(evidence) => patchCycle({ evidence })}
                multiline
              />
            </div>
            <div className="target-grid">
              <article>
                <h3>Jumps</h3>
                <p>{focus.jumps}</p>
              </article>
              <article>
                <h3>Spins</h3>
                <p>{focus.spins}</p>
              </article>
              <article>
                <h3>Skating skills</h3>
                <p>{focus.skills}</p>
              </article>
            </div>
            <p className="muted">
              PDF’teki 150 dk örnek dağılımı: {focus.ice}. Senin planın 2 × 80 =
              160 dk. Dağılım antrenörünle uyarlanır; bunlar kazanılmış sonuçlar
              veya garanti değildir.
            </p>
            <p className="muted">
              Space Dwarfs · prototip 15 Mayıs. Bootcamp · mevcut program,
              gerçek konularını sen girersin. Creator · başlangıçta haftada bir
              ana gönderi.
            </p>
            <button className="primary" onClick={() => setView("week")}>
              Bu dönemin haftasını planla <ArrowRight size={16} />
            </button>
          </section>
          <section className="panel">
            <h2>Dönem değerlendirmesi & sonraki döngü</h2>
            <Field
              label="Ne gelişti, ne zorladı, neyi azaltıyorum?"
              value={cyclePlan.review}
              onChange={(review) => patchCycle({ review })}
              multiline
            />
            <Field
              label="Sonraki döngünün üç önceliği"
              value={cyclePlan.nextPriorities}
              onChange={(nextPriorities) => patchCycle({ nextPriorities })}
              multiline
            />
            <div className="actions">
              <button
                onClick={() => {
                  setDate(ctx.cycle.reviewStart);
                  setView("week");
                }}
              >
                13. haftayı aç
              </button>
              <button
                disabled={ctx.cycle.number === 4}
                onClick={() => {
                  setDate(cycles[ctx.cycle.number].start);
                  setView("year");
                }}
              >
                Sonraki döngüyü aç
              </button>
            </div>
            {ctx.cycle.number === 4 && (
              <p>
                2028 planını bu değerlendirmeden hareketle hazırlayabilirsin. Bu
                görünüm dört döngüyü kapsar.
              </p>
            )}
          </section>
        </>
      )}

      {view === "week" && (
        <>
          <section className="panel">
            <div className="section-title">
              <h2>Önce bu haftaya yer aç.</h2>
              <span className="tag">
                {summary.done} / {summary.total} tamamlandı
              </span>
            </div>
            <div className="two-col">
              <Field
                label="Haftanın tek odağı"
                value={weekPlan.focus}
                onChange={(focus) => patchWeek({ focus })}
              />
              <Field
                label="Bu hafta görmek istediğim çıktılar"
                value={weekPlan.outcomes}
                onChange={(outcomes) => patchWeek({ outcomes })}
              />
            </div>
            <div className="planning-summary">
              <span>
                {Math.floor(summary.minutes / 60)} sa {summary.minutes % 60} dk
                plan
              </span>
              <span>{summary.skipped} ara verildi</span>
              <span>
                Kişisel antrenman {summary.trainingMinutes} dk · eğitmenlik{" "}
                {summary.teachingMinutes} dk
              </span>
              <span>Saat belirtilmeyen işler esnek.</span>
            </div>
            <details>
              <summary>Bu dönemin paten hedefleri & haftalık önceliğim</summary>
              <p>
                {cyclePlan.outcomes ||
                  "Dönem hedeflerini Yıllık döngüler görünümünde seçebilirsin."}
              </p>
              <p>{focus.jumps}</p>
              <p>{focus.spins}</p>
              <p>{focus.skills}</p>
              <p className="muted">
                Takvim teknik hazır oluşu belirlemez; antrenör
                değerlendirmesiyle ilerle.
              </p>
            </details>
          </section>
          <div className="week-board">
            {dates.map((d, i) => {
              const items = actionsForDate(state, d);
              return (
                <section
                  className={`week-day ${d === date ? "selected" : ""}`}
                  key={d}
                >
                  <button
                    className="week-day-head"
                    onClick={() => selectDay(d)}
                  >
                    <span>{dayNames[i]}</span>
                    <strong>{new Date(d + "T12:00:00Z").getUTCDate()}</strong>
                    <small>
                      {
                        items.filter((a) => actionStatus(state, a) === "done")
                          .length
                      }
                      /{items.length} tamamlandı
                    </small>
                  </button>
                  {items.map((a) => (
                    <div
                      className={`week-action ${actionStatus(state, a)}`}
                      key={a.id}
                    >
                      <ActionCheck action={a} state={state} update={update} />
                      <button
                        className="week-action-label"
                        onClick={() => selectDay(d)}
                      >
                        <small>
                          {a.time || "Esnek"} · {a.minutes} dk
                        </small>
                        <span>{a.title}</span>
                      </button>
                    </div>
                  ))}
                  <button className="text-button" onClick={() => selectDay(d)}>
                    Günü aç / aksiyon ekle <ArrowRight size={13} />
                  </button>
                </section>
              );
            })}
          </div>
          <section className="panel">
            <h2>Haftanın izi</h2>
            <Field
              label="Ne yaptım? Ne işe yaradı? Sonraki hafta neyi değiştireceğim?"
              value={weekPlan.review}
              onChange={(review) => patchWeek({ review })}
              multiline
            />
            <button onClick={() => setView("print")}>
              <Printer size={16} /> Haftanın kartlarını / defterini aç
            </button>
          </section>
        </>
      )}

      {view === "day" && (
        <>
          <section className="panel">
            <p className="eyebrow">
              {dayNames[ctx.weekday]} · {formatDate(date)}
            </p>
            <h2>Bugün benden beklenenler</h2>
            <p>
              {weekPlan.focus
                ? `Haftanın odağı: ${weekPlan.focus}`
                : "Önce sabit saatler, sonra esnek küçük adımlar. Kaçan bir gün borç değildir."}
            </p>
            <div className="day-strip">
              {dates.map((d, i) => (
                <button
                  key={d}
                  aria-pressed={d === date}
                  className={d === date ? "primary" : ""}
                  onClick={() => setDate(d)}
                >
                  {dayNames[i].slice(0, 3)}{" "}
                  {new Date(d + "T12:00:00Z").getUTCDate()}
                </button>
              ))}
            </div>
          </section>
          <div className="daily-actions">
            {actions.map((a) => (
              <ActionCard
                key={a.id}
                action={a}
                state={state}
                update={update}
                openBootcamp={openBootcamp}
              />
            ))}
          </div>
          {Object.values(state.planActions).some(
            (a) => a.date === date && a.hidden,
          ) && (
            <section className="panel">
              <h3>Plandan kaldırılanlar</h3>
              {Object.values(state.planActions)
                .filter((a) => a.date === date && a.hidden)
                .map((a) => (
                  <div className="actions" key={a.id}>
                    <span>{a.title}</span>
                    <button
                      onClick={() =>
                        update((s) => ({
                          ...s,
                          planActions: {
                            ...s.planActions,
                            [a.id]: { ...s.planActions[a.id], hidden: false },
                          },
                        }))
                      }
                    >
                      Plana geri al
                    </button>
                  </div>
                ))}
            </section>
          )}
          <AddAction key={date} date={date} update={update} />
          <section className="panel">
            <h2>Günün kaydı</h2>
            <Field
              label="Bugün ne yaptım, ne öğrendim?"
              value={state.journal[date] || ""}
              onChange={(value) =>
                update((s) => ({
                  ...s,
                  journal: { ...s.journal, [date]: value },
                }))
              }
              multiline
            />
            <p className="muted">
              Notlar ve işaretler kaydedilir. JSON yedeğini Veriler & ayarlar
              bölümünden indirebilirsin.
            </p>
          </section>
        </>
      )}

      {view === "rhythm" && (
        <>
          <section className="panel">
            <h2>Haftanın tekrar eden ritmi</h2>
            <p>
              Salı / cuma 80 dk bireysel buz; çarşamba 80 dk ve pazar 2 × 40 dk
              eğitmenlik. Her gün esneme, haftada iki gün kuvvet. Kuvvet için
              pazartesi/perşembe ve 30 dk; esneme için 10 dk düzenlenebilir
              başlangıç önerisidir.
            </p>
            <p>
              Şablon değişiklikleri tüm yılın tekrarlarını günceller. Tek güne
              özel düzenlemeler o günün kartından yapılır ve şablondan
              önceliklidir. Eğitmenlik kişisel antrenman süresinden ayrıdır.
            </p>
            <button onClick={() => openBootcamp(date)}>
              Bootcamp saatleri ve oturum istisnaları
            </button>
          </section>
          {Object.values(state.routines).map((r) => (
            <RoutineEditor key={r.id} routine={r} update={update} />
          ))}
          <button
            onClick={() => {
              const id = crypto.randomUUID();
              update((s) => ({
                ...s,
                routines: {
                  ...s.routines,
                  [id]: {
                    id,
                    title: "Yeni haftalık aksiyon",
                    instruction: "",
                    area: "personal",
                    weekdays: [0],
                    time: "",
                    minutes: 15,
                    enabled: true,
                    reviewWeek: false,
                    until: PLAN_END,
                    category: "life",
                  },
                },
              }));
            }}
          >
            <Plus size={16} /> Tekrarlayan aksiyon ekle
          </button>
        </>
      )}

      {view === "print" && (
        <>
          <section className="panel">
            <h2>Bu haftayı yanında taşı.</h2>
            <p>
              Günlük kartlar ve haftalık çalışma defteri, ekrandaki aynı
              aksiyonlardan üretilir. Çıktılar notlarını içerebilir.
            </p>
            <div className="actions">
              <button
                aria-pressed={printKind === "cards"}
                className={printKind === "cards" ? "primary" : ""}
                onClick={() => setPrintKind("cards")}
              >
                7 günlük aksiyon kartı
              </button>
              <button
                aria-pressed={printKind === "workbook"}
                className={printKind === "workbook" ? "primary" : ""}
                onClick={() => setPrintKind("workbook")}
              >
                Haftalık çalışma defteri
              </button>
              <button onClick={() => window.print()}>
                <Printer size={16} /> A4 yazdır / PDF
              </button>
            </div>
          </section>
          <WeeklyPrint state={state} start={ctx.weekStart} kind={printKind} />
        </>
      )}
    </div>
  );
}

function ActionCheck({
  action,
  state,
  update,
}: {
  action: PlanAction;
  state: AppState;
  update: Update;
}) {
  return (
    <input
      type="checkbox"
      aria-label={`${action.title} · ${action.date} tamamlandı`}
      checked={actionStatus(state, action) === "done"}
      onChange={(e) =>
        setStatus(update, action, e.target.checked ? "done" : "open")
      }
    />
  );
}
function setStatus(update: Update, action: PlanAction, status: ActionStatus) {
  update((s) => ({
    ...s,
    ...(action.source === "daily" && linkedDailyTask(action.date)
      ? {
          days: {
            ...s.days,
            [action.date]: { ...(s.days[action.date] || emptyDay()), status },
          },
        }
      : {}),
    actionLogs: {
      ...s.actionLogs,
      [action.id]: { status, notes: s.actionLogs[action.id]?.notes || "" },
    },
    ...(action.source === "bootcamp"
      ? {
          sessions: {
            ...s.sessions,
            [action.date]: {
              ...(s.sessions[action.date] || emptySession()),
              attended: status === "done",
            },
          },
        }
      : {}),
    ...(action.id === `routine:korean:${action.date}`
      ? {
          habits: s.habits.map((h) =>
            h.id === "korean"
              ? {
                  ...h,
                  checks:
                    status === "done"
                      ? [...new Set([...h.checks, action.date])]
                      : h.checks.filter((d) => d !== action.date),
                }
              : h,
          ),
        }
      : {}),
  }));
}
function ActionCard({
  action: a,
  state,
  update,
  openBootcamp,
}: {
  action: PlanAction;
  state: AppState;
  update: Update;
  openBootcamp: (date: string) => void;
}) {
  const status = actionStatus(state, a);
  const edit = (patch: Partial<PlanAction>) =>
    update((s) => ({
      ...s,
      planActions: { ...s.planActions, [a.id]: { ...a, ...patch } },
    }));
  return (
    <article className={`panel action-card ${status}`}>
      <div className="action-title">
        <ActionCheck action={a} state={state} update={update} />
        <div>
          <span className="eyebrow">
            {a.time || "ESNEK SAAT"} · {a.minutes} DK · {areaLabels[a.area]}
          </span>
          <h3>{a.title}</h3>
        </div>
        <span className="tag">
          {status === "done"
            ? "Tamamlandı"
            : status === "skipped"
              ? "Ara verildi"
              : "Planlandı"}
        </span>
      </div>
      <p>{a.instruction}</p>
      <p className="muted">Minimum: {a.minimum}</p>
      <details>
        <summary>Gözlem, not & düzenleme</summary>
        <Field
          label={`${a.title} · gözlem / çıktı / klip`}
          value={actionNotes(state, a)}
          onChange={(notes) =>
            update((s) => ({
              ...s,
              ...(a.source === "daily" && linkedDailyTask(a.date)
                ? {
                    days: {
                      ...s.days,
                      [a.date]: { ...(s.days[a.date] || emptyDay()), notes },
                    },
                  }
                : {}),
              actionLogs: {
                ...s.actionLogs,
                [a.id]: { status: s.actionLogs[a.id]?.status || status, notes },
              },
            }))
          }
          multiline
        />
        {a.source === "bootcamp" ? (
          <button onClick={() => openBootcamp(a.date)}>
            Oturum konusu, saat & istisna
          </button>
        ) : (
          <>
            <Field
              label="Aksiyon başlığı"
              value={a.title}
              onChange={(title) => edit({ title })}
            />
            <Field
              label="Bugünün çalışma içeriği"
              value={a.instruction}
              onChange={(instruction) => edit({ instruction })}
              multiline
            />
            <div className="two-col">
              <TimeInput value={a.time} onChange={(time) => edit({ time })} />
              <MinutesInput
                value={a.minutes}
                onChange={(minutes) => edit({ minutes })}
              />
            </div>
            {a.id.startsWith("routine:ice-") && (
              <div className="actions">
                <button onClick={() => edit({ time: "09:50–11:10" })}>
                  09:50–11:10
                </button>
                <button onClick={() => edit({ time: "10:30–11:50" })}>
                  10:30–11:50
                </button>
              </div>
            )}
          </>
        )}
        <div className="actions">
          <button
            onClick={() =>
              setStatus(update, a, status === "skipped" ? "open" : "skipped")
            }
          >
            {status === "skipped" ? "Tekrar plana al" : "Bu aksiyona ara ver"}
          </button>
          {a.source !== "bootcamp" && (
            <button onClick={() => edit({ hidden: true })}>
              Bu günün planından kaldır
            </button>
          )}
        </div>
      </details>
    </article>
  );
}
function TimeInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="field">
      <span>Saat / saat aralığı (boş = esnek)</span>
      <input
        key={value}
        defaultValue={value}
        placeholder="09:50–11:10"
        onChange={(e) => e.currentTarget.setCustomValidity("")}
        onBlur={(e) => {
          const time = e.currentTarget.value.trim();
          if (validPlanTime(time)) onChange(time);
          else {
            e.currentTarget.setCustomValidity(
              "09:50 veya 09:50–11:10 biçiminde, bitiş başlangıçtan sonra olmalı.",
            );
            e.currentTarget.reportValidity();
          }
        }}
      />
    </label>
  );
}
function MinutesInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="field">
      <span>Planlanan süre (dk)</span>
      <input
        key={value}
        type="number"
        min={1}
        max={1440}
        step={1}
        defaultValue={value}
        onBlur={(e) => {
          if (e.currentTarget.value && e.currentTarget.checkValidity())
            onChange(Number(e.currentTarget.value));
          else e.currentTarget.reportValidity();
        }}
        required
      />
    </label>
  );
}
function AreaSelect({
  value,
  onChange,
}: {
  value: Area;
  onChange: (v: Area) => void;
}) {
  return (
    <label className="field">
      <span>Gelişim alanı</span>
      <select value={value} onChange={(e) => onChange(e.target.value as Area)}>
        {Object.entries(areaLabels).map(([id, label]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
function AddAction({ date, update }: { date: string; update: Update }) {
  const [title, setTitle] = useState("");
  const [instruction, setInstruction] = useState("");
  const [area, setArea] = useState<Area>("personal");
  const [minutes, setMinutes] = useState(15);
  const [time, setTime] = useState("");
  return (
    <section className="panel">
      <h2>Bu güne aksiyon ekle</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          const id = `custom:${crypto.randomUUID()}`;
          update((s) => ({
            ...s,
            planActions: {
              ...s.planActions,
              [id]: {
                id,
                date,
                title: title.trim(),
                instruction,
                minimum: "Tek küçük adım seç.",
                area,
                time,
                minutes,
                source: "custom",
                hidden: false,
              },
            },
          }));
          setTitle("");
          setInstruction("");
        }}
      >
        <label className="field">
          <span>Yeni aksiyon</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>
        <Field
          label="Ne yapacağım?"
          value={instruction}
          onChange={setInstruction}
          multiline
        />
        <div className="two-col">
          <AreaSelect value={area} onChange={setArea} />
          <TimeInput value={time} onChange={setTime} />
          <MinutesInput value={minutes} onChange={setMinutes} />
        </div>
        <button className="primary" type="submit">
          <Plus size={16} /> Aksiyonu ekle
        </button>
      </form>
    </section>
  );
}
function RoutineEditor({
  routine: r,
  update,
}: {
  routine: Routine;
  update: Update;
}) {
  const edit = (patch: Partial<Routine>) =>
    update((s) => ({
      ...s,
      routines: { ...s.routines, [r.id]: { ...s.routines[r.id], ...patch } },
    }));
  return (
    <section className="panel routine-editor">
      <div className="section-title">
        <h3>{r.title}</h3>
        <label className="planning-check">
          <input
            type="checkbox"
            checked={r.enabled}
            onChange={(e) => edit({ enabled: e.target.checked })}
          />{" "}
          Plana dahil
        </label>
      </div>
      <details>
        <summary>Gün, saat & içeriği düzenle</summary>
        <Field
          label="Tekrarlayan aksiyon başlığı"
          value={r.title}
          onChange={(title) => edit({ title })}
        />
        <Field
          label="Çalışma içeriği"
          value={r.instruction}
          onChange={(instruction) => edit({ instruction })}
          multiline
        />
        <fieldset className="weekday-checks">
          <legend>Haftanın günleri</legend>
          {dayNames.map((name, i) => (
            <label key={name}>
              <input
                type="checkbox"
                checked={r.weekdays.includes(i)}
                disabled={r.weekdays.length === 1 && r.weekdays[0] === i}
                onChange={(e) =>
                  edit({
                    weekdays: e.target.checked
                      ? [...r.weekdays, i].sort()
                      : r.weekdays.filter((n) => n !== i),
                  })
                }
              />
              {name}
            </label>
          ))}
        </fieldset>
        <div className="two-col">
          <AreaSelect value={r.area} onChange={(area) => edit({ area })} />
          <TimeInput value={r.time} onChange={(time) => edit({ time })} />
          <MinutesInput
            value={r.minutes}
            onChange={(minutes) => edit({ minutes })}
          />
          <label className="field">
            <span>Tekrarın son günü</span>
            <input
              type="date"
              min={PLAN_START}
              max={PLAN_END}
              value={r.until}
              onChange={(e) => {
                if (planDates.includes(e.target.value))
                  edit({ until: e.target.value });
              }}
            />
          </label>
          <label className="field">
            <span>Yük türü</span>
            <select
              value={r.category}
              onChange={(e) =>
                edit({ category: e.target.value as Routine["category"] })
              }
            >
              <option value="training">Kişisel antrenman</option>
              <option value="teaching">Eğitmenlik</option>
              <option value="life">Diğer yaşam alanı</option>
            </select>
          </label>
        </div>
        {r.id.startsWith("ice-") && (
          <div className="actions">
            <button onClick={() => edit({ time: "09:50–11:10" })}>
              09:50–11:10
            </button>
            <button onClick={() => edit({ time: "10:30–11:50" })}>
              10:30–11:50
            </button>
          </div>
        )}
        <label className="planning-check">
          <input
            type="checkbox"
            checked={r.reviewWeek}
            onChange={(e) => edit({ reviewWeek: e.target.checked })}
          />{" "}
          13. değerlendirme haftasında da göster
        </label>
      </details>
      <p className="muted">
        {r.weekdays.map((i) => dayNames[i]).join(", ")} ·{" "}
        {r.time || "Esnek saat"} · {r.minutes} dk ·{" "}
        {r.category === "teaching"
          ? "Eğitmenlik"
          : r.category === "training"
            ? "Kişisel antrenman"
            : areaLabels[r.area]}
      </p>
    </section>
  );
}
