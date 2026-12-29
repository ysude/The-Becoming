# Live setup status · 29 December 2026

Frontend: [The Becoming](https://the-becoming.ysude.workers.dev/). The latest code release is commit `774c12e`, deployed at 100% traffic as Worker version `0c854eb3`, including the sticky sidebar correction. The initial integration was deployed from `b02854e` on 29 December 2026 at 16:27 UTC.

The Cloudflare account subdomain is now `ysude.workers.dev`. The new production hostname was verified in the dashboard and successfully opened over HTTPS. Supabase Site URL and its sole production recovery redirect use the new hostname. Initial TLS provisioning briefly failed and subsequently recovered without bypassing browser security. Existing database records are unchanged. Browser sessions, LocalStorage and IndexedDB are origin-specific: sign in again on the new address to load cloud data; unsynchronized local data and recovery copies are not automatically transferred from the old origin. The signed-in verification described below was performed before the hostname change.

Connected database: [Supabase project](https://supabase.com/dashboard/project/wboqnmvmpcjnhacjqwju), Frankfurt. Public URL: `https://wboqnmvmpcjnhacjqwju.supabase.co`. Existing workspace records were preserved.

Recorded migrations:

- `20261229135916` — `create_becoming_workspace` (already present; local baseline filename aligned to this history).
- `20261229161409` — `local_first_sync` (applied by this task).

Verified live: email auth reachable and enabled; public signups disabled; anonymous workspace read/save, receipt reads and sync RPC denied. Both exposed tables have RLS owner policies. The sync RPC is SECURITY INVOKER. No new table/function security advisory was reported. The existing Auth advisory **Leaked Password Protection Disabled** remains; see [remediation](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection). No paid features were enabled.

Local `.env.local` and `.env` were preserved and remain ignored. No secret/service-role key was used. No real user password was requested, stored in tests or changed.

Final local verification: lint passed; 33 unit/PostgreSQL tests passed; 7 production Chromium tests passed; normal production build passed. Cards rendered as 45 A4 pages; the workbook passed its cover/90-day/13-review and minimum 104-page checks. Mobile/desktop Settings screenshots and browser print PDFs are in the ignored `artifacts/` directory. Browser scenarios include explicit cached-account access without an active session.

Production Site URL is correct and the exact `https://the-becoming.ysude.workers.dev/?recovery=1` redirect was added and verified in the dashboard. The deployed login and recovery controls are enabled. A recovery request through the live UI returned success, and the user confirmed receipt of the reset email. The callback/new-password submission was intentionally not completed at the user's request. Supabase uses default templates and its built-in sender; custom SMTP is disabled. Cloudflare's existing build variables contain both required public Supabase values.

The five implementation commits were pushed to `feature/becoming-mvp` before deployment. Local lint, 31 tests and a normal production build passed again. The original untracked handoff ZIP was left untouched.

Live signed-in verification: a temporary journal marker reached Supabase at revision 3, survived a reload, and Settings showed zero pending changes. An offline edit remained durable and synchronized after reconnecting; the original empty journal text was restored and confirmed in Supabase at revision 5. Session persistence, manual sync and logout were exercised. No original notes were removed.

Live testing exposed Cloudflare's redirected `/index.html` response being rejected during offline navigation. Fix commit `a23bdbc` reconstructs the cached document as a fresh response. It is deployed at 100% traffic as Worker version `75d4a437`; offline reload now renders the live workspace. Browser network throttling and forced-update settings were restored afterward. Lint, 33 unit/database tests, 7 browser tests and production build passed for the fix.

A fresh recovery request through the signed-out production app returned success, and the user confirmed that the reset email arrived. The user chose not to change the password; callback/new-password completion remains untested. Synchronization on a second physical device remains unverified. No SMTP credentials or real-user passwords were requested in chat. The automated two-device conflict tests use isolated contexts and controlled HTTP responses.
