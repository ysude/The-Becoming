import { useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Leaf,
  LayoutDashboard,
  CalendarDays,
  Target,
  Flower2,
  BookOpen,
  NotebookPen,
  Timer,
  Clapperboard,
  Printer,
  Settings,
  Menu,
  Sprout,
  GraduationCap,
  Orbit,
  Languages,
  Footprints,
  Download,
  Plus,
} from "lucide-react";
import { dailyTasks, weeklyThemes } from "../content/dailyTasks";
import {
  addDays,
  cycleDates,
  formatDate,
  scheduled,
  sessionDates,
  todayLocal,
} from "../lib/dates";
import {
  emptyDay,
  emptySession,
  freshState,
  parseState,
  progress,
} from "../lib/storage";
import type {
  AppState,
  Area,
  AreaEntry,
  CreatorItem,
  Goal,
  Session,
} from "../types";
import { Field } from "../components/Fields";
import Focus from "../features/focus/Focus";
import Printables from "../features/printables/Printables";
import Planner from "../features/planning/Planner";
import {
  initialPlanDate,
  planningDay,
  planDates,
  PLAN_END,
} from "../features/planning/calendar";
import { weekSummary } from "../features/planning/model";
const nav = [
  ["home", "Genel bakış", LayoutDashboard],
  ["planning", "Döngü & haftalık plan", CalendarDays],
  ["days", "90 günlük yolculuk", CalendarDays],
  ["goals", "Hedeflerim", Target],
  ["habits", "Alışkanlıklarım", Flower2],
  ["areas", "Gelişim alanlarım", Sprout],
  ["workbook", "Çalışma defterim", BookOpen],
  ["journal", "Günlüğüm", NotebookPen],
  ["focus", "Odak zamanı", Timer],
  ["creator", "Creator Kit", Clapperboard],
  ["print", "Yazdırılabilirler", Printer],
  ["settings", "Veriler & ayarlar", Settings],
] as const;
const areaNames: Record<Area, string> = {
  career: "Kariyer & okul",
  bootcamp: "Bootcamp",
  "space-dwarfs": "Space Dwarfs",
  skating: "Artistik paten",
  korean: "Korece",
  health: "İyi oluş",
  habits: "Alışkanlıklar",
  finances: "Finans",
  relationships: "İlişkiler",
  content: "İçerik",
  personal: "Kişisel gelişim",
};
const uid = () => crypto.randomUUID();
export default function App({
  state,
  update,
  account,
  beforeReplace,
}: {
  state: AppState;
  update: (fn: (s: AppState) => AppState) => void;
  account?: ReactNode;
  beforeReplace?: () => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [page, setPage] = useState("home");
  const [mobile, setMobile] = useState(false);
  const [date, setDate] = useState(() => {
    const t = todayLocal();
    return cycleDates.includes(t) ? t : "2027-01-01";
  });
  const [week, setWeek] = useState(0);
  const [journalDate, setJournalDate] = useState(date);
  const [planningDate, setPlanningDate] = useState(initialPlanDate);
  const [area, setArea] = useState<Area>("bootcamp");
  const [sessionDate, setSessionDate] = useState("2027-01-04");
  const [printKind, setPrintKind] = useState<"cards" | "workbook">("cards");
  const [search, setSearch] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const task = dailyTasks.find((t) => t.date === date)!;
  const day = state.days[date] || emptyDay();
  const completed = Object.values(state.days).filter(
    (d) => d.status === "done",
  ).length;
  const skipped = Object.values(state.days).filter(
    (d) => d.status === "skipped",
  ).length;
  const pct = progress(state.days);
  const planContext = planningDay(initialPlanDate())!;
  const planSummary = weekSummary(state, planContext.weekStart);
  const patchDay = (patch: Partial<typeof day>) =>
    update((s) => ({
      ...s,
      days: {
        ...s.days,
        [date]: { ...(s.days[date] || emptyDay()), ...patch },
      },
    }));
  const go = (p: string) => {
    setPage(p);
    setMobile(false);
    window.scrollTo({ top: 0 });
  };
  const sessions = Array.from(
    new Set([
      ...sessionDates,
      ...Object.keys(state.sessions).filter((d) => state.sessions[d].extra),
    ]),
  ).sort();
  const nextSession = sessions.find(
    (d) =>
      d >= date &&
      !state.sessions[d]?.cancelled &&
      !state.sessions[d]?.attended,
  );
  const activeSession =
    (scheduled(date) || state.sessions[date]?.extra) &&
    !state.sessions[date]?.cancelled;
  const streak = (() => {
    let n = 0;
    let d = date;
    while (state.days[d]?.status === "done") {
      n++;
      d = addDays(d, -1);
    }
    return n;
  })();
  const download = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `becoming-backup-${todayLocal()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const goalEdit = (id: string, p: Partial<Goal>) =>
    update((s) => ({
      ...s,
      goals: s.goals.map((g) => (g.id === id ? { ...g, ...p } : g)),
    }));
  const editEntry = (id: string, p: Partial<AreaEntry>) =>
    update((s) => ({
      ...s,
      entries: s.entries.map((e) => (e.id === id ? { ...e, ...p } : e)),
    }));
  const editCreator = (id: string, p: Partial<CreatorItem>) =>
    update((s) => ({
      ...s,
      creator: s.creator.map((e) => (e.id === id ? { ...e, ...p } : e)),
    }));
  const session = state.sessions[sessionDate] || emptySession();
  const editSession = (p: Partial<Session>) =>
    update((s) => ({
      ...s,
      sessions: {
        ...s.sessions,
        [sessionDate]: { ...(s.sessions[sessionDate] || emptySession()), ...p },
      },
    }));
  const dayDetail = (
    <section className="panel daily-detail">
      <div className="row">
        <span className="eyebrow">
          GÜN {task.day} · {task.theme}
        </span>
        <span className="tag">{task.estimatedMinutes} dk</span>
      </div>
      <h2>{task.title}</h2>
      <p>{task.instruction}</p>
      <div className="minimum">
        <Leaf size={18} />
        <div>
          <b>Bugün küçük başlamak da yeterli.</b>
          <p>{task.minimumVersion}</p>
        </div>
      </div>
      {activeSession && (
        <aside>
          <b>Bugün bootcamp · {state.sessions[date]?.time || "18:00–21:00"}</b>
          <p>
            Planlanan oturumu doğrula. Katılırsan üç kavram, bir soru ve bir
            küçük uygulama fikri kaydet. Bunu günlük çalışmana dahil
            edebilirsin.
          </p>
        </aside>
      )}
      <label className="field">
        <span>Bugünkü çalışma biçimim</span>
        <select
          value={day.mode}
          onChange={(e) =>
            patchDay({ mode: e.target.value as typeof day.mode })
          }
        >
          <option value="minimum">Minimum · 5–10 dk</option>
          <option value="standard">
            Standart · {task.estimatedMinutes} dk
          </option>
          <option value="deep">Derin odak · kendi hızımda</option>
        </select>
      </label>
      <div className="actions">
        <button
          className={day.status === "done" ? "primary" : "outline"}
          onClick={() =>
            patchDay({ status: day.status === "done" ? "open" : "done" })
          }
        >
          <Check size={16} />{" "}
          {day.status === "done" ? "Tamamlandı · geri al" : "Tamamladım"}
        </button>
        <button
          onClick={() =>
            patchDay({ status: day.status === "skipped" ? "open" : "skipped" })
          }
        >
          {day.status === "skipped"
            ? "Ara verildi · geri al"
            : "Bugüne ara ver"}
        </button>
      </div>
      <Field
        label={task.evidencePrompt}
        value={day.notes}
        onChange={(notes) => patchDay({ notes })}
        multiline
      />
      {task.reflectionQuestions.map((q, i) => (
        <Field
          key={q}
          label={q}
          value={day.answers[i] || ""}
          onChange={(v) => {
            const answers = [...day.answers];
            answers[i] = v;
            patchDay({ answers });
          }}
          multiline
        />
      ))}
    </section>
  );
  return (
    <>
      <div className="app-shell">
        <aside className={`sidebar ${mobile ? "is-open" : ""}`}>
          <a
            className="brand"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              go("home");
            }}
          >
            <span className="brand-mark">
              <Sprout size={30} />
            </span>
            <span>
              the becoming<span className="brand-sub">P R O J E C T</span>
            </span>
          </a>
          <div className="edition">2027 · GREEN EDITION</div>
          <nav aria-label="Ana menü">
            {nav.map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => go(id)}
                className={page === id ? "selected" : ""}
              >
                <Icon size={18} />
                {label}
                {id === "creator" && <span className="tiny">KIT</span>}
              </button>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <Leaf size={23} />
            <p>
              Bir anda her şey değil.
              <br />
              <b>Her gün, biraz daha sen.</b>
            </p>
            <span>4 DÖNGÜ · 4 OCAK 2027 BAŞLANGICI</span>
          </div>
        </aside>
        <main>
          <header className="topbar">
            <button
              className="mobile-menu"
              aria-label="Menüyü aç / kapat"
              onClick={() => setMobile(!mobile)}
            >
              <Menu />
            </button>
            <span>KİŞİSEL GELİŞİM ALANIN</span>
            <div>
              <span className="live-dot" /> Kişisel hesabın{" "}
              <span className="avatar">S</span>
            </div>
          </header>
          {error && (
            <div role="alert" className="error">
              {error} <button onClick={download}>Yedek indir</button>
            </div>
          )}
          <div className="page-content">
            <div className="page-heading">
              <div>
                <p className="eyebrow">YENİ BİR YIL. KENDİ RİTMİN.</p>
                <h1>
                  {page === "home"
                    ? "Kendine doğru, bir adım."
                    : nav.find((n) => n[0] === page)?.[1]}
                </h1>
                <p>
                  {page === "home"
                    ? "Mükemmel günlerin değil, küçük adımların birikimi."
                    : "Küçük adımların için sade, sana ait bir alan."}
                </p>
              </div>
              {page !== "planning" && (
                <label className="date-picker">
                  Görüntülenen gün
                  <input
                    aria-label="Görüntülenen gün"
                    type="date"
                    min="2027-01-01"
                    max={page === "journal" ? PLAN_END : "2027-03-31"}
                    value={page === "journal" ? journalDate : date}
                    onChange={(e) => {
                      if (
                        page === "journal" &&
                        (cycleDates.includes(e.target.value) ||
                          planDates.includes(e.target.value))
                      )
                        setJournalDate(e.target.value);
                      else if (cycleDates.includes(e.target.value))
                        setDate(e.target.value);
                    }}
                  />
                </label>
              )}
            </div>
            {todayLocal() < "2027-01-01" && page === "home" && (
              <p className="preview-note">
                Yolculuğun 1 Ocak’ta başlıyor. Şu an seçili günün
                önizlemesindesin.
              </p>
            )}
            {page === "home" && (
              <>
                <section className="panel planning-home-link">
                  <div>
                    <p className="eyebrow">
                      YILLIK PLAN · Q{planContext.cycle.number} / HAFTA{" "}
                      {planContext.week}
                    </p>
                    <h2>Bu haftanın planı, gün gün.</h2>
                    <p>
                      12 hafta çalışma + 1 hafta değerlendirme. Haftada{" "}
                      {planSummary.total} aksiyon; {planSummary.done}{" "}
                      tamamlandı. Esnek taslağını düzenle.
                    </p>
                  </div>
                  <button className="primary" onClick={() => go("planning")}>
                    Haftamı aç <ArrowRight size={16} />
                  </button>
                </section>
                <section className="hero">
                  <div>
                    <p className="eyebrow">
                      90 GÜNLÜK YOLCULUĞUN · HAFTA {task.week}
                    </p>
                    <h2>
                      Küçük adımlar.
                      <br />
                      <em>Kök salan bir değişim.</em>
                    </h2>
                    <p>
                      Kendi hızında büyümek için buradasın.
                      <br />
                      Bugün her şeyi değil, sana iyi gelecek bir şeyi yap.
                    </p>
                    <button className="cream-button" onClick={() => go("days")}>
                      Bugünün adımına git <ArrowRight size={17} />
                    </button>
                  </div>
                  <div className="growth-art" aria-hidden="true">
                    <div className="orbit o1" />
                    <div className="orbit o2" />
                    <Sprout strokeWidth={0.65} />
                    <span>GROW AT YOUR OWN PACE</span>
                  </div>
                </section>
                <section className="stats">
                  <div>
                    <span>YOLCULUK</span>
                    <strong>
                      {completed}
                      <small> / 90 gün</small>
                    </strong>
                    <div className="progress">
                      <i style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <div>
                    <span>BÜYÜME EVRESİ</span>
                    <strong>
                      {pct < 25
                        ? "Tohum"
                        : pct < 50
                          ? "Filiz"
                          : pct < 80
                            ? "Köklenme"
                            : "Çiçeklenme"}{" "}
                      <Sprout size={23} />
                    </strong>
                    <small>%{pct} tamamlandı</small>
                  </div>
                  <div>
                    <span>DEVAMLILIK</span>
                    <strong>
                      {streak}
                      <small> günlük iz</small>
                    </strong>
                    <small>
                      {skipped
                        ? `${skipped} gün ara · yeniden başlayabilirsin`
                        : "Her küçük adım sayılır"}
                    </small>
                  </div>
                  <div>
                    <span>BU HAFTANIN TEMASI</span>
                    <strong className="theme-stat">{task.theme}</strong>
                    <small>Hafta {task.week} / 13</small>
                  </div>
                </section>
                <div className="dashboard-grid">
                  <section className="panel today-card">
                    <div className="section-title">
                      <p className="eyebrow">BUGÜNÜN KÜÇÜK ADIMI</p>
                      <span className="tag">{task.estimatedMinutes} dk</span>
                    </div>
                    <span className="day-badge">
                      {String(task.day).padStart(2, "0")}
                    </span>
                    <h2>{task.title}</h2>
                    <p>{task.instruction}</p>
                    <div className="actions">
                      <button className="primary" onClick={() => go("days")}>
                        Adımı aç <ArrowRight size={16} />
                      </button>
                      <button
                        className="icon-button"
                        aria-label="Bugünkü görevi tamamla veya geri al"
                        onClick={() =>
                          patchDay({
                            status: day.status === "done" ? "open" : "done",
                          })
                        }
                      >
                        <Check size={20} />
                        {day.status === "done" ? "Tamamlandı" : "Tamamla"}
                      </button>
                    </div>
                    <div className="card-footer">
                      <Leaf size={15} /> Minimum versiyon da bir adımdır.
                    </div>
                  </section>
                  <section className="panel">
                    <div className="section-title">
                      <h3>Ritmini koru</h3>
                      <button
                        className="text-button"
                        onClick={() => go("habits")}
                      >
                        Düzenle <ArrowUpRight size={14} />
                      </button>
                    </div>
                    <p className="muted">
                      {formatDate(date)} · alışkanlıkların
                    </p>
                    {state.habits.length === 0 && (
                      <p>Henüz alışkanlık eklemedin.</p>
                    )}
                    {state.habits.map((h) => (
                      <label className="habit-row" key={h.id}>
                        <input
                          type="checkbox"
                          checked={h.checks.includes(date)}
                          onChange={() =>
                            update((s) => ({
                              ...s,
                              habits: s.habits.map((x) =>
                                x.id === h.id
                                  ? {
                                      ...x,
                                      checks: x.checks.includes(date)
                                        ? x.checks.filter((d) => d !== date)
                                        : [...x.checks, date],
                                    }
                                  : x,
                              ),
                            }))
                          }
                        />
                        <span>{h.title}</span>
                      </label>
                    ))}
                    <div className="next-session">
                      <span className="eyebrow">SIRADAKİ PLANLANAN OTURUM</span>
                      <h3>Turkcell Bootcamp</h3>
                      <p>
                        {nextSession
                          ? `${formatDate(nextSession)} · ${state.sessions[nextSession]?.time || "18:00–21:00"}`
                          : "Planlanan oturum kalmadı."}
                      </p>
                      <button
                        className="text-button"
                        onClick={() => {
                          setArea("bootcamp");
                          if (nextSession) setSessionDate(nextSession);
                          go("areas");
                        }}
                      >
                        Oturum takvimini aç <ArrowRight size={15} />
                      </button>
                    </div>
                  </section>
                </div>
                <div className="section-title tracks-heading">
                  <h2>Hayatının farklı renkleri</h2>
                  <button className="text-button" onClick={() => go("areas")}>
                    Tüm alanlar <ArrowRight size={15} />
                  </button>
                </div>
                <div className="track-grid">
                  {(
                    [
                      ["bootcamp", GraduationCap, "Öğren, dene, kaydet."],
                      ["space-dwarfs", Orbit, "Prototip · 15 Mayıs 2027"],
                      ["skating", Footprints, "Buzda, kendi ritminde."],
                      ["korean", Languages, "Bir ders, bir küçük iz."],
                    ] as const
                  ).map(([a, Icon, sub]) => (
                    <button
                      className="track-card"
                      key={a}
                      onClick={() => {
                        setArea(a);
                        go("areas");
                      }}
                    >
                      <Icon size={25} />
                      <ArrowUpRight className="track-arrow" size={17} />
                      <h3>{areaNames[a]}</h3>
                      <p>{sub}</p>
                      <span>
                        {a === "bootcamp"
                          ? Object.values(state.sessions).filter(
                              (x) => x.attended && !x.cancelled,
                            ).length
                          : state.entries.filter((x) => x.area === a)
                              .length}{" "}
                        {a === "bootcamp" ? "katılım" : "kayıt"}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
            {page === "planning" && (
              <Planner
                state={state}
                update={update}
                date={planningDate}
                setDate={setPlanningDate}
                openBootcamp={(d) => {
                  setSessionDate(d);
                  setArea("bootcamp");
                  go("areas");
                }}
              />
            )}
            {page === "days" && (
              <>
                <div className="panel">
                  <div className="section-title">
                    <h2>90 küçük adım, bir yolculuk</h2>
                    <label className="field">
                      <span>Hafta filtresi</span>
                      <select
                        value={week}
                        onChange={(e) => setWeek(Number(e.target.value))}
                      >
                        <option value={0}>Tüm haftalar</option>
                        {weeklyThemes.map((t, i) => (
                          <option key={t} value={i + 1}>
                            {i + 1}. hafta · {t}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="day-grid">
                    {dailyTasks
                      .filter((t) => !week || t.week === week)
                      .map((t) => (
                        <button
                          key={t.day}
                          title={`${formatDate(t.date)} · ${t.title}`}
                          aria-label={`Gün ${t.day}: ${t.title}`}
                          aria-pressed={date === t.date}
                          className={`${date === t.date ? "chosen" : ""} ${state.days[t.date]?.status || ""}`}
                          onClick={() => setDate(t.date)}
                        >
                          {t.day}
                          {state.days[t.date]?.status === "done" && (
                            <Check size={10} />
                          )}
                        </button>
                      ))}
                  </div>
                  <p className="muted">
                    {completed} tamamlandı · {skipped} ara verildi · Koyu yeşil:
                    seçili gün, açık yeşil: tamamlandı.
                  </p>
                </div>
                <div className="day-nav">
                  <button
                    disabled={task.day === 1}
                    onClick={() => setDate(addDays(date, -1))}
                  >
                    <ChevronLeft size={16} /> Önceki
                  </button>
                  <span>{formatDate(date)}</span>
                  <button
                    disabled={task.day === 90}
                    onClick={() => setDate(addDays(date, 1))}
                  >
                    Sonraki <ChevronRight size={16} />
                  </button>
                </div>
                {dayDetail}
              </>
            )}
            {page === "goals" && (
              <>
                <p>
                  En fazla üç çeyreklik hedef. Yüzdeyi kendi ölçütüne göre
                  güncelle.
                </p>
                {state.goals.map((g) => (
                  <section className="panel" key={g.id}>
                    <Field
                      label="Hedef"
                      value={g.title}
                      onChange={(title) => goalEdit(g.id, { title })}
                    />
                    <div className="two-col">
                      <Field
                        label="Neden önemli?"
                        value={g.why}
                        onChange={(why) => goalEdit(g.id, { why })}
                      />
                      <Field
                        label="Başlangıç noktam"
                        value={g.baseline}
                        onChange={(baseline) => goalEdit(g.id, { baseline })}
                      />
                      <Field
                        label="31 Mart ölçütüm"
                        value={g.target}
                        onChange={(target) => goalEdit(g.id, { target })}
                      />
                      <label className="field">
                        <span>Alan</span>
                        <select
                          value={g.area}
                          onChange={(e) =>
                            goalEdit(g.id, { area: e.target.value as Area })
                          }
                        >
                          {Object.entries(areaNames).map(([v, n]) => (
                            <option key={v} value={v}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <label className="field">
                      <span>İlerleme · %{g.progress}</span>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={g.progress}
                        onChange={(e) =>
                          goalEdit(g.id, { progress: Number(e.target.value) })
                        }
                      />
                    </label>
                    <button
                      onClick={() =>
                        update((s) => ({
                          ...s,
                          goals: s.goals.filter((x) => x.id !== g.id),
                        }))
                      }
                    >
                      Hedefi kaldır
                    </button>
                  </section>
                ))}
                <button
                  className="primary"
                  disabled={state.goals.length >= 3}
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      goals: [
                        ...s.goals,
                        {
                          id: uid(),
                          title: "",
                          why: "",
                          baseline: "",
                          target: "",
                          area: "personal",
                          progress: 0,
                        },
                      ],
                    }))
                  }
                >
                  <Plus size={16} /> Hedef ekle ({state.goals.length}/3)
                </button>
              </>
            )}
            {page === "habits" && (
              <section className="panel">
                <h2>Küçük tekrarlar</h2>
                <p>
                  İşaretler seçili güne aittir: {formatDate(date)}. Kaçan gün
                  bir borç değildir.
                </p>
                {state.habits.map((h) => (
                  <div key={h.id} className="habit-edit">
                    <input
                      type="checkbox"
                      aria-label={`${h.title} · ${date}`}
                      checked={h.checks.includes(date)}
                      onChange={() =>
                        update((s) => ({
                          ...s,
                          habits: s.habits.map((x) =>
                            x.id === h.id
                              ? {
                                  ...x,
                                  checks: x.checks.includes(date)
                                    ? x.checks.filter((d) => d !== date)
                                    : [...x.checks, date],
                                }
                              : x,
                          ),
                        }))
                      }
                    />
                    <Field
                      label="Alışkanlık adı"
                      value={h.title}
                      onChange={(title) =>
                        update((s) => ({
                          ...s,
                          habits: s.habits.map((x) =>
                            x.id === h.id ? { ...x, title } : x,
                          ),
                        }))
                      }
                    />
                    <span>
                      Bu hafta{" "}
                      {
                        h.checks.filter((d) =>
                          cycleDates
                            .slice((task.week - 1) * 7, task.week * 7)
                            .includes(d),
                        ).length
                      }
                      /{Math.min(7, 90 - (task.week - 1) * 7)}
                    </span>
                    <button
                      onClick={() =>
                        update((s) => ({
                          ...s,
                          habits: s.habits.filter((x) => x.id !== h.id),
                        }))
                      }
                    >
                      Kaldır
                    </button>
                  </div>
                ))}
                <button
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      habits: [
                        ...s.habits,
                        { id: uid(), title: "Yeni alışkanlık", checks: [] },
                      ],
                    }))
                  }
                >
                  + Alışkanlık ekle
                </button>
              </section>
            )}
            {page === "areas" && (
              <>
                <div className="tabs" aria-label="Gelişim alanı">
                  {Object.entries(areaNames).map(([v, n]) => (
                    <button
                      className={area === v ? "active" : ""}
                      key={v}
                      onClick={() => setArea(v as Area)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <h2>{areaNames[area]}</h2>
                {area === "bootcamp" ? (
                  <section className="panel">
                    <h3>Turkcell Geleceği Yazanlar · Oyun Programlama</h3>
                    <p>
                      Pazartesi & Cumartesi · 18:00–21:00 · 4 Ocak–20 Mayıs
                      2027. Bunlar planlanan oturumlardır; tatil ve
                      değişiklikleri doğrulayıp düzenle. Konular gerçek
                      derslerden sonra senin tarafından girilir.
                    </p>
                    <div className="two-col">
                      <label className="field">
                        <span>Planlanan oturum</span>
                        <select
                          value={sessionDate}
                          onChange={(e) => setSessionDate(e.target.value)}
                        >
                          {sessions.map((d) => (
                            <option key={d} value={d}>
                              {formatDate(d)}
                              {state.sessions[d]?.cancelled ? " · iptal" : ""}
                            </option>
                          ))}
                        </select>
                      </label>
                      <Field
                        label="İstisna / ek oturum tarihi"
                        type="date"
                        value={sessionDate}
                        onChange={(v) => {
                          if (v) setSessionDate(v);
                        }}
                      />
                    </div>
                    {!scheduled(sessionDate) && !session.extra && (
                      <button onClick={() => editSession({ extra: true })}>
                        Bu tarihe ek oturum ekle
                      </button>
                    )}
                    {(scheduled(sessionDate) || session.extra) && (
                      <>
                        <div className="checks">
                          <label>
                            <input
                              type="checkbox"
                              checked={session.cancelled}
                              onChange={(e) =>
                                editSession({
                                  cancelled: e.target.checked,
                                  attended: e.target.checked
                                    ? false
                                    : session.attended,
                                })
                              }
                            />{" "}
                            Oturum iptal / tatil
                          </label>
                          <label>
                            <input
                              type="checkbox"
                              disabled={session.cancelled}
                              checked={session.attended}
                              onChange={(e) =>
                                editSession({ attended: e.target.checked })
                              }
                            />{" "}
                            Katıldım
                          </label>
                        </div>
                        <Field
                          label="Saat / değişiklik"
                          value={session.time}
                          onChange={(time) => editSession({ time })}
                        />
                        {(
                          [
                            "topic",
                            "assignment",
                            "notes",
                            "practice",
                            "link",
                            "question",
                          ] as const
                        ).map((k, i) => (
                          <Field
                            key={k}
                            label={
                              [
                                "Gerçek ders konusu",
                                "Ödev / teslim tarihi",
                                "Notlar · üç kavram",
                                "Küçük uygulama fikri",
                                "Commit / kaynak bağlantısı",
                                "Açık sorum",
                              ][i]
                            }
                            value={session[k]}
                            onChange={(v) => editSession({ [k]: v })}
                            multiline={k === "notes"}
                          />
                        ))}
                        {session.extra && !scheduled(sessionDate) && (
                          <button
                            onClick={() =>
                              update((s) => {
                                const copy = { ...s.sessions };
                                delete copy[sessionDate];
                                return { ...s, sessions: copy };
                              })
                            }
                          >
                            Ek oturumu kaldır
                          </button>
                        )}
                      </>
                    )}
                  </section>
                ) : (
                  <>
                    <p>
                      {area === "space-dwarfs"
                        ? "Üç kişilik ekip · 2D Unity koloni / üretim otomasyonu · oynanabilir prototip hedefi: 15 Mayıs 2027. Görevler ve ilerleme manuel kaydedilir."
                        : area === "skating"
                          ? "Mevcut pratiğini gözlemle. Teknik hedeflerini antrenörünle belirle; kliplerin dosyalarını değil, bağlantılarını sakla."
                          : area === "korean"
                            ? "Mevcut kursunu takip et · varsayılan ders alışkanlığı 14:00."
                            : "Gerçek çalışmaların, gözlemlerin ve sonraki adımların."}
                    </p>
                    <button
                      className="primary"
                      onClick={() =>
                        update((s) => ({
                          ...s,
                          entries: [
                            {
                              id: uid(),
                              area,
                              date,
                              title: "",
                              notes: "",
                              next: "",
                              link: "",
                              status: "Planlandı",
                              milestone: "",
                              priority: "Normal",
                              blocker: "",
                              effort: "",
                            },
                            ...s.entries,
                          ],
                        }))
                      }
                    >
                      + Kayıt ekle
                    </button>
                    {state.entries
                      .filter((e) => e.area === area)
                      .map((e) => (
                        <section key={e.id} className="panel">
                          <div className="two-col">
                            <Field
                              label="Tarih"
                              type="date"
                              value={e.date}
                              onChange={(date) => editEntry(e.id, { date })}
                            />
                            <Field
                              label={
                                area === "skating"
                                  ? "Çalışılan beceri / gözlem"
                                  : area === "korean"
                                    ? "Mevcut ders / tekrar"
                                    : "Görev / başlık"
                              }
                              value={e.title}
                              onChange={(title) => editEntry(e.id, { title })}
                            />
                          </div>
                          <Field
                            label="Not / gözlem"
                            value={e.notes}
                            onChange={(notes) => editEntry(e.id, { notes })}
                            multiline
                          />
                          <Field
                            label="Sonraki adım"
                            value={e.next}
                            onChange={(next) => editEntry(e.id, { next })}
                          />
                          <Field
                            label="Klip / issue / PR bağlantısı (manuel)"
                            value={e.link}
                            onChange={(link) => editEntry(e.id, { link })}
                          />
                          <label className="field">
                            <span>Durum</span>
                            <select
                              value={e.status}
                              onChange={(v) =>
                                editEntry(e.id, { status: v.target.value })
                              }
                            >
                              {[
                                "Planlandı",
                                "Devam ediyor",
                                "Bloke",
                                "Tamamlandı",
                              ].map((v) => (
                                <option key={v}>{v}</option>
                              ))}
                            </select>
                          </label>
                          {area === "space-dwarfs" && (
                            <div className="two-col">
                              <Field
                                label="Kilometre taşı"
                                value={e.milestone}
                                onChange={(milestone) =>
                                  editEntry(e.id, { milestone })
                                }
                              />
                              <Field
                                label="Öncelik"
                                value={e.priority}
                                onChange={(priority) =>
                                  editEntry(e.id, { priority })
                                }
                              />
                              <Field
                                label="Engel / takım sorusu"
                                value={e.blocker}
                                onChange={(blocker) =>
                                  editEntry(e.id, { blocker })
                                }
                              />
                            </div>
                          )}
                          {area === "skating" && (
                            <Field
                              label="Algılanan efor (kendi ifadenle)"
                              value={e.effort}
                              onChange={(effort) => editEntry(e.id, { effort })}
                            />
                          )}
                          <button
                            onClick={() =>
                              update((s) => ({
                                ...s,
                                entries: s.entries.filter((x) => x.id !== e.id),
                              }))
                            }
                          >
                            Kaydı kaldır
                          </button>
                        </section>
                      ))}
                  </>
                )}
              </>
            )}
            {page === "workbook" && (
              <>
                {dayDetail}
                <section className="panel">
                  <p className="eyebrow">
                    HAFTA {task.week} · {weeklyThemes[task.week - 1]}
                  </p>
                  <h2>Dur, bak, devam et.</h2>
                  <p>
                    Ne işe yaradı? Neler zorladı? Neyi bırakıyorum? Önümüzdeki
                    haftanın tek önceliği ne? Bootcamp, proje, paten, Korece ve
                    dinlenme dengesi nasıldı?
                  </p>
                  <Field
                    label="Haftalık değerlendirmem"
                    multiline
                    value={state.reviews[String(task.week)] || ""}
                    onChange={(v) =>
                      update((s) => ({
                        ...s,
                        reviews: { ...s.reviews, [task.week]: v },
                      }))
                    }
                  />
                  <button
                    onClick={() => {
                      setPrintKind("workbook");
                      go("print");
                    }}
                  >
                    Tam defteri yazdırmaya hazırlan
                  </button>
                </section>
              </>
            )}
            {page === "journal" && (
              <>
                <section className="panel">
                  <h2>{formatDate(journalDate)}</h2>
                  <p>Burada bir sonuç üretmek zorunda değilsin.</p>
                  <Field
                    label="Bugün aklımda kalanlar"
                    multiline
                    value={state.journal[journalDate] || ""}
                    onChange={(v) =>
                      update((s) => ({
                        ...s,
                        journal: { ...s.journal, [journalDate]: v },
                      }))
                    }
                  />
                </section>
                <Field
                  label="Günlüklerde ara"
                  value={search}
                  onChange={setSearch}
                />
                {Object.entries(state.journal)
                  .filter(
                    ([, text]) =>
                      text.trim() &&
                      text
                        .toLocaleLowerCase("tr")
                        .includes(search.toLocaleLowerCase("tr")),
                  )
                  .sort(([a], [b]) => b.localeCompare(a))
                  .map(([d, text]) => (
                    <article className="panel" key={d}>
                      <button
                        className="text-button"
                        onClick={() => setJournalDate(d)}
                      >
                        {formatDate(d)} · düzenle
                      </button>
                      <p className="preserve">{text}</p>
                    </article>
                  ))}
              </>
            )}
            <div hidden={page !== "focus"}>
              <Focus />
            </div>
            {page === "creator" && (
              <>
                <section className="panel creator-intro">
                  <p className="eyebrow">HAYATINDAN, OLDUĞU KADARIYLA.</p>
                  <h2>Üretirken kaydet. Haftada bir paylaş.</h2>
                  <p>
                    Dört sütun: oyun geliştirme, paten, üniversite, kişisel
                    gelişim. Başlangıç ritmi haftada yaklaşık bir ana gönderi;
                    ekstra paylaşım zorunlu değil.
                  </p>
                  <p>
                    Özgün giriş fikirleri: “Bu hafta çözemediğim şey bana ne
                    öğretti?” · “Aynı hareketi yeniden denerken fark ettiğim bir
                    ayrıntı.” · “Prototipte küçük bir kararın büyük etkisi.”
                  </p>
                  <button
                    className="primary"
                    onClick={() =>
                      update((s) => ({
                        ...s,
                        creator: [
                          {
                            id: uid(),
                            title: "",
                            pillar: "Oyun geliştirme",
                            hook: "",
                            story: "",
                            shots: "",
                            cta: "",
                            caption: "",
                            date: "",
                            status: "Fikir",
                            clip: "",
                          },
                          ...s.creator,
                        ],
                      }))
                    }
                  >
                    + Fikir / klip ekle
                  </button>
                </section>
                <Field
                  label="Fikir ve klip bankasında ara"
                  value={search}
                  onChange={setSearch}
                />
                {["Fikir", "Hazırlanıyor", "Planlandı", "Yayınlandı"].map(
                  (status) => (
                    <section key={status}>
                      <h3>
                        {status} ·{" "}
                        {
                          state.creator.filter((c) => c.status === status)
                            .length
                        }
                      </h3>
                      {state.creator
                        .filter(
                          (c) =>
                            c.status === status &&
                            JSON.stringify(c)
                              .toLocaleLowerCase("tr")
                              .includes(search.toLocaleLowerCase("tr")),
                        )
                        .map((c) => (
                          <article className="panel" key={c.id}>
                            <Field
                              label="Fikir / klip başlığı"
                              value={c.title}
                              onChange={(title) => editCreator(c.id, { title })}
                            />
                            <div className="two-col">
                              <label className="field">
                                <span>Sütun</span>
                                <select
                                  value={c.pillar}
                                  onChange={(e) =>
                                    editCreator(c.id, {
                                      pillar: e.target.value,
                                    })
                                  }
                                >
                                  {[
                                    "Oyun geliştirme",
                                    "Paten",
                                    "Üniversite",
                                    "Kişisel gelişim",
                                  ].map((v) => (
                                    <option key={v}>{v}</option>
                                  ))}
                                </select>
                              </label>
                              <label className="field">
                                <span>Durum</span>
                                <select
                                  value={c.status}
                                  onChange={(e) =>
                                    editCreator(c.id, {
                                      status: e.target.value,
                                    })
                                  }
                                >
                                  {[
                                    "Fikir",
                                    "Hazırlanıyor",
                                    "Planlandı",
                                    "Yayınlandı",
                                  ].map((v) => (
                                    <option key={v}>{v}</option>
                                  ))}
                                </select>
                              </label>
                              <Field
                                label="Planlanan paylaşım tarihi"
                                type="date"
                                value={c.date}
                                onChange={(date) => editCreator(c.id, { date })}
                              />
                              <Field
                                label="Klip bağlantısı / envanter notu"
                                value={c.clip}
                                onChange={(clip) => editCreator(c.id, { clip })}
                              />
                            </div>
                            {(
                              [
                                "hook",
                                "story",
                                "shots",
                                "cta",
                                "caption",
                              ] as const
                            ).map((k, i) => (
                              <Field
                                key={k}
                                label={
                                  [
                                    "Giriş cümlesi / hook",
                                    "Anlatı: başlangıç → deneme → öğrenme",
                                    "Çekim listesi / izin notları",
                                    "İzleyici sorusu / CTA",
                                    "Açıklama metni",
                                  ][i]
                                }
                                value={c[k]}
                                onChange={(v) => editCreator(c.id, { [k]: v })}
                                multiline
                              />
                            ))}
                            <button
                              onClick={() =>
                                update((s) => ({
                                  ...s,
                                  creator: s.creator.filter(
                                    (x) => x.id !== c.id,
                                  ),
                                }))
                              }
                            >
                              Fikri kaldır
                            </button>
                          </article>
                        ))}
                    </section>
                  ),
                )}
              </>
            )}
            {page === "print" && (
              <>
                <section className="panel">
                  <h2>Aynı yolculuk, kâğıt üzerinde.</h2>
                  <p>
                    90 kart veya tam çalışma defteri. A4 seç, ölçeği %100 tut ve
                    tarayıcı üst/alt bilgilerini kapat. Defter, günlük notlarını
                    içerir; paylaşmadan önce kontrol et.
                  </p>
                  <div className="actions">
                    <button
                      className={printKind === "cards" ? "primary" : ""}
                      onClick={() => setPrintKind("cards")}
                    >
                      90 günlük kart
                    </button>
                    <button
                      className={printKind === "workbook" ? "primary" : ""}
                      onClick={() => setPrintKind("workbook")}
                    >
                      Tam çalışma defteri
                    </button>
                    <button onClick={() => window.print()}>
                      <Printer size={16} /> Yazdır / PDF kaydet
                    </button>
                  </div>
                  <p className="muted">
                    {printKind === "cards"
                      ? "Her A4 sayfada iki kart · 45 sayfa"
                      : "Kapak + 90 günlük sayfa + 13 haftalık değerlendirme · boş defter yaklaşık 104 sayfa; uzun notlar ek sayfa oluşturabilir"}
                  </p>
                </section>
                <div className="print-preview">
                  <Printables kind={printKind} state={state} />
                </div>
              </>
            )}
            {page === "settings" && (
              <section className="panel">
                {account}
                <h2>Verilerin sana ait.</h2>
                <p>
                  Kayıtlar bu cihazda saklanır. Hesabınla giriş yaptığında
                  Supabase üzerinden cihazlar arasında eşitlenir. Çevrimdışı
                  değişiklikler bu tarayıcıda bekler. Düzenli JSON yedeği al;
                  yedekler günlük ve kişisel notlarını içerir. Harici izleme
                  kullanılmaz.
                </p>
                <p>
                  Yıllık plan: 4 Ocak 2027–2 Ocak 2028; dört kez 12 hafta
                  çalışma + 1 hafta değerlendirme. İlk 90 günlük yolculuk 1
                  Ocak–31 Mart tarihleriyle korunur.
                </p>
                <div className="actions">
                  <button className="primary" onClick={download}>
                    <Download size={16} /> JSON dışa aktar
                  </button>
                  <button onClick={() => fileRef.current?.click()}>
                    JSON içe aktar
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".json,application/json"
                    hidden
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        if (f.size > 5_000_000)
                          throw new Error("Yedek 5 MB sınırını aşıyor.");
                        const imported = parseState(await f.text());
                        if (
                          window.confirm(
                            "Bu yedek mevcut kayıtlarının yerini alacak. Devam edilsin mi?",
                          )
                        ) {
                          await beforeReplace?.();
                          update(() => imported);
                        }
                      } catch (err) {
                        setError(
                          err instanceof Error
                            ? err.message
                            : "Dosya okunamadı.",
                        );
                      }
                      e.target.value = "";
                    }}
                  />
                </div>
                <hr />
                <h3>Yeni bir başlangıç</h3>
                <p>
                  Sıfırlama hesabındaki tüm ilerlemeyi ve notları boşaltır ve bu
                  değişiklik diğer cihazlarına da eşitlenir. Önce yedek al.
                </p>
                <button
                  className="danger"
                  onClick={async () => {
                    if (
                      window.confirm(
                        "Hesabındaki tüm ilerleme ve notlar sıfırlansın mı? Bu değişiklik diğer cihazlara da eşitlenir. Önce JSON yedeği al.",
                      )
                    ) {
                      try {
                        await beforeReplace?.();
                        update(() => freshState());
                      } catch {
                        setError(
                          "Yedek kaydedilemedi; sıfırlama durduruldu. Önce JSON yedeği indir.",
                        );
                      }
                    }
                  }}
                >
                  Hesap verilerimi sıfırla
                </button>
              </section>
            )}
            <footer>
              <span>THE BECOMING PROJECT</span>
              <span>
                Küçük adımlar. Sana ait bir yolculuk. <Leaf size={13} />
              </span>
            </footer>
          </div>
        </main>
      </div>
    </>
  );
}
