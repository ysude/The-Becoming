# The Becoming Project — Codex Product Brief

> **Güncel kapsam — yıllık cyclic planning:** Kullanıcının yeni talebiyle 4 Ocak 2027 Pazartesi başlayan dört adet 13 haftalık dönem eklenir. Her dönem 84 gün çalışma + 7 gün değerlendirme / dinlenme / sonraki dönemi planlama içerir. Q1: 4 Ocak–4 Nisan; Q2: 5 Nisan–4 Temmuz; Q3: 5 Temmuz–3 Ekim; Q4: 4 Ekim–2 Ocak 2028. Aşağıdaki 1 Ocak–31 Mart bölümü mevcut 90 günlük yolculuğun korunmuş kapsamıdır; eski kayıtların tarihleri kaydırılmaz. Yeni ana kapsam yıl → dönem → hafta → gün → aksiyon takibidir.
>
> Haftalık kişisel takvim: salı ve cuma sabahı 2 × 40 dk bireysel buz; 09:50–11:10 veya 10:30–11:50 seçeneği. Eğitmenlik çarşamba 21:25–22:45; pazar 09:25–10:05 ve 11:40–12:20. Her gün esneme ve haftada iki gün kuvvet; kuvvet günleri/süreleri ile esneme süresi düzenlenebilir önerilerdir. Eğitmenlik doğrudan antrenmandan ayrı izlenir. Paten PDF’indeki dört gelişim aşaması dönem hedeflerine referanstır; kullanıcının tarih ve saat düzeltmeleri önceliklidir. Teknik geçişler antrenör değerlendirmesine bağlıdır.

> Edition: 2027 / Green Edition  
> Project: original, private-first 90-day personal growth system; **not** a copy of any Skool program.  
> Initial cycle: **1 January–31 March 2027** (90 calendar days).  
> Main deliverable: a real, responsive GitHub-hosted web application, with workbook and printables generated from the same content data.

## 1. What we are building

One cohesive project with four outputs:

1. **Interactive dashboard (main product).** Daily challenge, 90-day calendar, progress, streak, goals, habits, journal, focus timer, area-specific trackers.
2. **Printable workbook.** 90 days of original writing prompts, tasks, notes and weekly reflections; print-ready A4 and comfortable on tablets.
3. **Daily cards.** 90 print-ready green daily cards, each with day number, title, task, minimal version, duration. Printed cards and dashboard must use identical canonical task data.
4. **Creator Kit.** Sustainable TikTok/Shorts content plan that documents actual life, without demanding daily posts. Hooks, idea bank, clip inventory, weekly posting planner, devlog/personal brand templates.

**Critical distinction:** This is not just a bootcamp organizer. It is the user's holistic personal development project, incorporating game development, degree/capstone, skating, Korean, wellness routines, and creative identity.

## 2. Individual context to respect

- The user is a computer engineering student, graduating in 2027, with ongoing academic commitments and game development career goals.
- **Turkcell Geleceği Yazanlar Oyun Programlama Bootcamp:** accepted. Starts **4 Jan 2027**; user states **Monday and Saturday, 18:00–21:00**; advertised conclusion **20 May 2027**. It is the main game-development education track; **do not create an additional competing curriculum**. Let the user record real syllabus topics and assignments as they arrive. Do not fabricate course material or holiday sessions.
- **Space Dwarfs:** separate 2D Unity top-down colony / production automation capstone, three-person team, playable prototype targeted **15 May 2027**. Its tasks remain independently tracked and balanced against bootcamp.
- **Figure skating:** progressive practice and skill video logging; protect rest/recovery; no unrealistic jump/technical prescriptions.
- **Korean language:** daily 14:00 lesson habit if appropriate; an existing separate course, track consistency rather than create duplicate lessons.
- **Content creator identity:** game dev + figure skating + university/progress; low-pressure personal brand, initially approximately one main post/week, potentially two later.
- The user wants an aesthetically polished **forest green / sage / warm ivory** visual identity, editorial serif headlines and clean modern body text.
- The user has earlier starter files (January bootcamp workbook, 31 daily cards, Excel tracker), but those are partial bootcamp-only outputs; they are reference material, **not the completed 90-day package**.

## 3. Design system

Color tokens:

- Forest `#284C3A` — dark headings, strong actions, navigation.
- Sage `#849C80` — subtle highlights, secondary UI.
- Pistachio `#C7D9B8` — small states, progression.
- Warm ivory `#F1EAD9` — section background.
- Antique gold `#B99A72` — rare decorative accent.
- White / paper `#FCFBF7` — cards and printable pages.

Aesthetic: calm, botanical, editorial, soft border radii, plenty of whitespace, elegant serif display titles, legible sans-serif UI, understated progress bars, tasteful seed→sprout→plant→bloom progress metaphor. **No lavender from the reference**, no garish gamification, no clutter.

UI language: Turkish-first, with English brand names and optional bilingual copy. Use Turkish glyph-supporting fonts. Dark mode is not required for MVP.

Accessibility: semantic headings, labeled controls, keyboard navigability, visible focus, contrast, responsive mobile-first layouts, reduced motion support.

## 4. Timeline and content model

The cycle runs 2027-01-01 to 2027-03-31 inclusive. Weeks 1–12 have 7 days each (84), then 6 days of closing / next-cycle planning. **Exactly 90 original daily tasks must exist** in canonical data before declaring the complete content done.

Weekly editorial themes:

1. Reset
2. Identity & Vision
3. Environment
4. Habits & Systems
5. Health & Energy
6. Confidence
7. Money & Independence
8. Relationships
9. Digital Presence
10. Personal Brand
11. Career & Skills
12. Future Self
13. Closing chapter — remaining six days (days 85–90)

Important: these are weekly themes for reflection, **not** a reason to postpone career or bootcamp until week 11. Actual work on all major tracks continues from the first week. Each daily task contributes to a concrete outcome or decision rather than vague generic affirmations.

Each day should define:

- `day` 1..90; ISO `date`, `week`; `theme`;
- `title` (short), `intention`, `instruction` (specific, actionable), `minimumVersion` (5–10 min), `estimatedMinutes` (normal 20–40 unless session-integrated), `reflectionQuestions` (2–4), `evidencePrompt`;
- `areas`: tags from `career`, `bootcamp`, `space-dwarfs`, `skating`, `korean`, `health`, `habits`, `finances`, `relationships`, `content`, `personal`;
- `isBootcampDay`, derived from schedule with user editable exceptions, never assumed for vacation dates;
- `completion` and notes are **user state**, not hardcoded into content.

MVP cadence should support **Minimum / Standard / Deep focus** rather than punishing imperfect streaks. A missed day is not a backlog; allow marking skipped and continue.

### Examples / content tone

- Day 1: life inventory / rate key areas and identify actual constraints.
- Day 2: how time is currently spent; realistic available hours.
- Day 3: inventory unfinished tasks and projects; stop/continue/defer.
- Day 4: energy map; focus/recovery windows.
- Day 5: choose three measurable results for March 31.
- Day 6: build a weekly timetable respecting fixed sessions.
- Day 7: first reflection / plan next week.
- Bootcamp day: after class record three concepts, one question, one tiny application idea; not a generic three-hour extra task.
- Skating day: log one technical observation and one short practice clip; no hard-coded advanced goals.
- Content day: select useful clips from real practice and record a lightweight story, not a forced daily video.

## 5. Product IA — MVP

Primary sidebar / navigation:

- **Home:** friendly today card, progress 1..90, meaningful focus, next scheduled commitment, completion controls.
- **90 Days:** 90-day grid, by-week and by-theme navigation, view/edit task completion and reflections.
- **My Goals & Vision:** up to 3 top quarterly goals, why, baseline, measurable outcome, linked areas.
- **My Habits:** editable habit list, daily check marks, non-judgmental review, weekly summaries.
- **Areas:** Bootcamp, Space Dwarfs, Skating, Korean, Personal + Content; each shows goals, notes, next actions.
- **My Workbook:** daily writing sections, weekly review and print-to-PDF / export.
- **Journal:** dated entries, search or filter.
- **Focus:** optional 25/50/90 minute timer with gentle controls.
- **Creator Kit:** idea bank, hooks, clip inventory, content calendar, weekly one-post template.
- **Printables:** print layout for 90 day cards and the workbook using the same data.
- **Settings & Data:** choose starting cycle, export/import JSON, reset with confirmation, adjust bootcamp exceptions, privacy notice.

### Bootcamp

- Fixed recurring session Monday and Saturday 18:00–21:00 starting 2027-01-04, with user-editable exceptions and an advertised overall program end 2027-05-20.
- Track attended session, date, actual topic, assignment, notes, self-led mini-practice, GitHub commit/link, blocking question.
- Do not pretend to know specific lessons before the user supplies the syllabus.
- Bootcamp calendar extends beyond March; life challenge still ends March 31.

### Space Dwarfs

- Track tasks by milestone, priorities, blocker, PR or commit URL, weekly review. Prototype target May 15.
- No fake automated GitHub connection for MVP; allow manual issue/PR links. GitHub connector integration is a later phase.

### Skating

- Practice date, skill, short observation, perceived effort, clip link; avoid health prescriptions. Visualizing progress is optional.

### Content creator kit

- 4 pillars: game dev / skating / university / personal growth.
- Capture clips to a searchable bank (metadata and links; don't upload video files in MVP).
- 1 primary post/week initial default; storyboard with hook, narrative, shot list, CTA, caption, posting date, status.
- Hook examples should be original. Do not copy the Skool's proprietary paid library.

## 6. Recommended architecture

- **React + TypeScript + Vite**.
- **Tailwind CSS** for utility styles with CSS variables/tokens for theme.
- React Router for navigation, a lightweight date utility such as `date-fns`.
- Domain-based components and typed models; data held separately from UI.
- **LocalStorage** for MVP persistence (no login, no server, no required paid providers); support JSON export/import. Build interfaces so Supabase sync/auth can be added later without rewriting core content logic.
- Deploy via **GitHub Pages or Vercel** (choose and document one). GitHub repository should contain README, AGENTS.md, tests and clear setup instructions.
- No pseudo-working controls: every button and input should either work or be transparently marked future/disabled.
- Print stylesheet with A4 card grid + printable workbook; browser's print-to-PDF is acceptable for first MVP. Don’t claim an exported PDF exists until it is actually implemented.

Suggested layout:

```
src/
  app/
  components/
  features/
    dashboard/
    challenge/
    goals/
    habits/
    workbook/
    journal/
    focus/
    bootcamp/
    skating/
    space-dwarfs/
    creator-kit/
    printables/
  content/
    dailyTasks.ts
    weeklyThemes.ts
  lib/
    dates.ts
    storage.ts
  types/
```

## 7. Definition of done: first implementation sprint

1. App boots with `npm install && npm run dev`, clean build and no console errors.
2. Distinct responsive home, 90-days grid, today task, daily detail page.
3. Works for dates 2027-01-01 through 2027-03-31 (90 exact).
4. 90 **original**, substantive task records exist in typed data; validate uniqueness, dates, dates across week boundaries.
5. Task completion, skipped status and reflection notes persist on reload.
6. Progress, next action, week indicator and gentle growth metaphor behave correctly.
7. Editable goal and habit tracker persist; no fake demonstration data suggesting achievements.
8. Bootcamp schedule correct in UI, attendance/notes editable, holiday/exception customization supported.
9. Creator Kit has a usable idea list and simple weekly content board.
10. Printer-friendly daily cards and workbook content output via print CSS.
11. JSON export/import; short README explaining data-local privacy and backup.
12. Small automated tests for date arithmetic, progression, and storage serialization; accessible labels for all inputs.

## 8. Subsequent sprints

- Sprint 2: detailed workbook formatting and 90 high-quality prompts; add full weekly review templates and printable finishing.
- Sprint 3: deeper area-specific trackers, Space Dwarfs milestone board, skating clip progression; content calendar.
- Sprint 4: polish, mobile PWA installation, optional Supabase sync and deployment, performance/accessibility pass.

## 9. Working method in Codex

- Start by inspecting existing repo and files; do not overwrite prior work silently.
- If no repo exists, initialize new codebase and first commit on a feature branch.
- Implement the sprint, run tests/build, show actual working UI, and report what is done vs deferred.
- Make source of truth one dataset for dashboard/workbook/cards.
- Provide screenshots and a short test checklist at end of each sprint.
- Do not request sensitive personal data or expose private notes in public example data.

## 10. Previous materials

If available, use the January bootcamp-only PDF cards/workbook and Excel tracker as inspiration, not as already-complete global deliverables. Reconcile contradictions with this spec before reusing tasks. The project-wide 90-day content should be newly authored and tailored, without copying the paid source course.
