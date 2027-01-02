# Codex agent instructions — The Becoming Project

Read `PROJECT_BRIEF.md` before editing code. We are creating an original personal 90-day growth dashboard, **not merely a bootcamp tracker**.

## Current scope extension

- The user's newer request adds four Monday-based 13-week cycles from Jan 4, 2027 through Jan 2, 2028, each with 12 work weeks + 1 review/planning week.
- Preserve the original Jan 1–Mar 31 challenge and dated user records. The 90-day rule below refers to that original challenge, not to the new 91-day planning cycles.
- New weekly/day UI and weekly cards/workbook share `actionsForDate` in `src/features/planning/model.ts`; linked original exercises reuse `dailyTasks.ts` and its existing completion/notes.
- Respect the user's ice/teaching schedule in the updated brief. Strength days/durations and stretching duration remain editable suggestions.

## Nonnegotiables

- Green color tokens: `#284C3A`, `#849C80`, `#C7D9B8`, `#F1EAD9`, `#B99A72`.
- The 90-day cycle is Jan 1–Mar 31, 2027, inclusive. Week 13 contains only days 85–90.
- Bootcamp on Monday and Saturday 18:00–21:00 beginning Jan 4, 2027; session exceptions must be user-editable. Do not invent lesson topics.
- Space Dwarfs is separate; prototype target May 15, 2027.
- Content creation starts at approximately one main post per week by default.
- One canonical typed daily-task dataset powers UI, workbook and printable cards.
- Prior existing PDFs were **only January bootcamp starter artifacts**; do not claim the full workbook, dashboard, 90 cards or creator kit are already completed.
- Local-first privacy; no secrets, no real identity/health info in committed fixtures; no external tracking required.

## Quality bar

- Responsive mobile first; accessible keyboard controls; no decorative/inert UI actions.
- Use React + TypeScript + Vite + Tailwind; readable domain-based components.
- Before reporting completion run lint, tests, and build; report any failures accurately.
- Use CSS print media for A4 printable daily cards and workbook; test in browser.
- Do not use paywalled Skool material verbatim or scrape content.

## Implementation priorities

1. Correctly seeded 90-day timeline and complete original content.
2. Working progress and journaling with durable local persistence/export/import.
3. Habit/goals and editable bootcamp session tracker.
4. Printables and Creator Kit from shared data.
5. Fine design polish and future optional cloud sync.
