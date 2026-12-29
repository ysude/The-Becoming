# Live setup status · 29 December 2026

Frontend: [The Becoming](https://the-becoming.sudeyldrm04.workers.dev/). Deployed through the existing Git-connected Cloudflare build from commit `b02854e`; Worker version `6ad88f50` reached 100% traffic on 29 December 2026 at 16:27 UTC.

Connected database: [Supabase project](https://supabase.com/dashboard/project/wboqnmvmpcjnhacjqwju), Frankfurt. Public URL: `https://wboqnmvmpcjnhacjqwju.supabase.co`. Existing workspace records were preserved.

Recorded migrations:

- `20261229135916` — `create_becoming_workspace` (already present; local baseline filename aligned to this history).
- `20261229161409` — `local_first_sync` (applied by this task).

Verified live: email auth reachable and enabled; public signups disabled; anonymous workspace read/save, receipt reads and sync RPC denied. Both exposed tables have RLS owner policies. The sync RPC is SECURITY INVOKER. No new table/function security advisory was reported. The existing Auth advisory **Leaked Password Protection Disabled** remains; see [remediation](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection). No paid features were enabled.

Local `.env.local` and `.env` were preserved and remain ignored. No secret/service-role key was used. No real user password was requested, stored in tests or changed.

Final local verification: lint passed; 31 unit/PostgreSQL tests passed; 7 production Chromium tests passed; normal production build passed. Cards rendered as 45 A4 pages; the workbook passed its cover/90-day/13-review and minimum 104-page checks. Mobile/desktop Settings screenshots and browser print PDFs are in the ignored `artifacts/` directory. Browser scenarios include explicit cached-account access without an active session.

Production Site URL is correct and the exact `https://the-becoming.sudeyldrm04.workers.dev/?recovery=1` redirect was added and verified in the dashboard. The deployed login and recovery controls are enabled. A recovery request through the live UI returned success; inbox delivery and callback/password completion are not yet verified. Supabase uses default templates and its built-in sender; custom SMTP is disabled. Cloudflare's existing build variables contain both required public Supabase values.

The five implementation commits were pushed to `feature/becoming-mvp` before deployment. Local lint, 31 tests and a normal production build passed again. The original untracked handoff ZIP was left untouched.

Remaining: user sign-in on the live site, signed-in multi-device/offline synchronization checks, and recovery email/callback verification. Configure custom SMTP only if the intended recipients cannot receive the built-in sender's messages. No SMTP credentials or real-user passwords were requested in chat. The automated browser suite uses controlled test HTTP responses; it does not establish live email delivery or a real-user round trip.
