# Live setup status · 29 December 2026

Frontend: [The Becoming](https://the-becoming.sudeyldrm04.workers.dev/). The new frontend changes are local and have not been deployed by this task.

Connected database: [Supabase project](https://supabase.com/dashboard/project/wboqnmvmpcjnhacjqwju), Frankfurt. Public URL: `https://wboqnmvmpcjnhacjqwju.supabase.co`. Existing workspace records were preserved.

Recorded migrations:

- `20261229135916` — `create_becoming_workspace` (already present; local baseline filename aligned to this history).
- `20261229161409` — `local_first_sync` (applied by this task).

Verified live: email auth reachable and enabled; public signups disabled; anonymous workspace read/save, receipt reads and sync RPC denied. Both exposed tables have RLS owner policies. The sync RPC is SECURITY INVOKER. No new table/function security advisory was reported. The existing Auth advisory **Leaked Password Protection Disabled** remains; see [remediation](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection). No paid features were enabled.

Local `.env.local` and `.env` were preserved and remain ignored. No secret/service-role key was used. No real user password was requested, stored in tests or changed.

Final local verification: lint passed; 31 unit/PostgreSQL tests passed; 7 production Chromium tests passed; normal production build passed. Cards rendered as 45 A4 pages; the workbook passed its cover/90-day/13-review and minimum 104-page checks. Mobile/desktop Settings screenshots and browser print PDFs are in the ignored `artifacts/` directory. Browser scenarios include explicit cached-account access without an active session.

Remaining: configure production reset redirect/email delivery, deploy a normal production build to the existing Cloudflare Worker, and perform the signed-in production acceptance steps in [DEPLOYMENT.md](DEPLOYMENT.md). The automated browser suite uses controlled test HTTP responses; it does not establish live email delivery or a real-user round trip.
