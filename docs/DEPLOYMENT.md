# Supabase + Cloudflare setup

## Existing deployment and database

Frontend: https://the-becoming.ysude.workers.dev/

Supabase project: `wboqnmvmpcjnhacjqwju` (Frankfurt). The existing workspace table and its records were preserved. No user notes or passwords were fetched. This checkout already had Supabase Auth, a JSON workspace, revision checks and LocalStorage. It had no IndexedDB or service-worker implementation; recovery storage and the offline shell are now included.

The database migration is applied to the connected project. The latest code release is commit `774c12e` (Worker version `0c854eb3`, 100% traffic), including the Cloudflare offline-navigation fix and sticky sidebar correction. The account subdomain is now `ysude.workers.dev`; the new site opened successfully over HTTPS, and Supabase Site URL/recovery redirect were updated. Live login/session persistence, saves, offline edits, reconnection, manual sync and logout were checked on the previous hostname. The user confirmed reset-email receipt. Custom SMTP remains disabled; the user intentionally skipped changing the password.

## Exact SQL migrations

Run these complete version-controlled files in order for a NEW database:

1. [`20261229135916_create_becoming_workspace.sql`](../supabase/migrations/20261229135916_create_becoming_workspace.sql): original table, payload constraint, owner policies, compare-and-swap save RPC.
2. [`20261229161409_local_first_sync.sql`](../supabase/migrations/20261229161409_local_first_sync.sql): additive operation receipts, RLS/grants and idempotent `sync_becoming_state` RPC. Does not reseed, clear or transform existing payloads. The old RPC remains usable by the previous frontend.

Both versions are already recorded on the connected live project. Do NOT paste them again there. The original local baseline filename `202612290001_workspace.sql` has been aligned with its existing remote migration version `20261229135916`; its SQL is unchanged. The new migration was created with the Supabase CLI and its filename aligned with the version recorded by the connected migration runner. This avoids pending duplicate migrations on future CLI deployments.

For another existing installation, inspect its migration history first. If the baseline already exists, apply only the additive migration and align history before using automatic migration push. Do not drop tables to resolve a history mismatch.

## Actual model and schema

The application already uses a validated `AppState` JSON aggregate. Keeping one row per user preserves the current component architecture and atomic import/export/reset semantics. Normalizing it into parallel tracker tables would introduce a second state model.

| Existing model / feature                                       | Stored in `becoming_states.payload` |
| -------------------------------------------------------------- | ----------------------------------- |
| Canonical task completion, mode, answers, evidence             | `days[date]`                        |
| Goals, baselines, targets, area, progress                      | `goals[]` by stable `id`            |
| Habits and date checks                                         | `habits[]` by stable `id`           |
| Bootcamp attendance, notes, questions, assignments, exceptions | `sessions[date]`                    |
| Space Dwarfs, skating, Korean and other area trackers          | `entries[]` by stable `id`          |
| Content ideas, clips, planning dates and statuses              | `creator[]` by stable `id`          |
| Weekly progress reviews                                        | `reviews[week]`                     |
| Journal                                                        | `journal[date]`                     |

There is no pre-existing persisted preferences model. Page, filters and focus-timer settings remain transient UI state. Cycle dates, daily task content and design tokens remain canonical application data, not duplicated database seeds. Adding a future preference domain should include backup validation and merge coverage.

`becoming_states`: `user_id` primary key/FK to `auth.users`, validated JSONB `payload` (5 MB bound), positive `revision`, `updated_at`.

`becoming_sync_receipts`: `(user_id, mutation_id)` primary key, expected/result revisions, payload fingerprint and creation time. Stores metadata, not a second copy of journal content. A retry with the same ID and body returns the original acknowledgement. A different body with the same ID is rejected. Receipts are retained so old offline requests cannot be mistaken for new writes. No paid retention job is required.

RLS is enabled on both exposed tables. Every policy checks `auth.uid() = user_id`; updates also check the new owner. `authenticated` gets state SELECT/INSERT/UPDATE, receipt SELECT/INSERT and RPC EXECUTE; `anon` gets none of these. Browser DELETE/TRUNCATE are revoked. Intentional application deletions are represented by absence in a revisioned snapshot and explicit deleted paths in the durable cache. Both functions use SECURITY INVOKER and an empty search path.

## Supabase dashboard settings

Open [The Becoming project](https://supabase.com/dashboard/project/wboqnmvmpcjnhacjqwju).

1. **Authentication → Sign In / Providers**: email/password enabled. Keep public signup disabled and anonymous sign-ins disabled, matching this private application. Create additional accounts through Authentication → Users when needed; never put passwords in fixtures or chat.
2. **Authentication → URL Configuration**:
   - Site URL: `https://the-becoming.ysude.workers.dev`
   - Redirect URLs: `https://the-becoming.ysude.workers.dev/?recovery=1`
   - For local development only, add `http://localhost:5173/?recovery=1`. Add a preview origin explicitly only when testing that origin. Avoid a broad production wildcard.
3. **Authentication → Email Templates → Reset Password**: keep a link to `{{ .ConfirmationURL }}`. The app calls `resetPasswordForEmail` with the allowed callback, receives `PASSWORD_RECOVERY`, and calls `updateUser` after the new password is entered. Keep the normal confirmation URL rather than pointing directly at the SPA without verification. See [Supabase password auth](https://supabase.com/docs/guides/auth/passwords).
4. **Authentication → Email / SMTP**: verify actual reset-email delivery. Supabase's built-in sender restricts recipients to organization team addresses and is rate limited; production recipients require custom SMTP. Use an existing mailbox/SMTP service or a provider's free allowance if needed; this implementation adds no paid subscription. Store SMTP credentials only in Supabase dashboard, never Vite. See [official SMTP limits](https://supabase.com/docs/guides/auth/auth-smtp).
5. **Data API / Integrations**: enable the REST Data API and expose `public`. Explicit grants are in the migrations; automatic grants are not required. Keep RLS enabled. Realtime and Storage buckets are not needed.
6. **API Keys**: use only the current `sb_publishable_...` key for the browser. Do not use `sb_secret_...`, `service_role`, database passwords or management tokens.
7. Password minimum: at least 8 characters to match the reset form, or a stronger server policy. The live advisor reports leaked-password protection disabled. If your existing plan supports it, enable it; a paid upgrade is not required for this integration. [Supabase password-security settings](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).

## Cloudflare Workers Static Assets

In the existing `the-becoming` Worker's **Builds → Settings → Build variables and secrets**, set:

```dotenv
VITE_SUPABASE_URL=https://wboqnmvmpcjnhacjqwju.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<current sb_publishable_... key from Supabase API Keys>
```

Node 22; install `npm ci`; build `npm run build`; deploy `npx wrangler deploy`. Keep the existing Cloudflare account, Worker name and domain. [`wrangler.jsonc`](../wrangler.jsonc) uses `dist` and `not_found_handling: single-page-application`; no Worker API/backend is introduced. See [Cloudflare Static Assets configuration](https://developers.cloudflare.com/workers/static-assets/).

The two VITE values are **build-time public configuration**, not runtime secrets. Setting only Worker runtime variables will not update the built JavaScript. Trigger a fresh build/deploy after changing them. For manual local deployment, `.env.local` supplies them during `npm run build`, then run `npx wrangler deploy`. Do not deploy the browser test build: it deliberately uses a fake test API. Run a normal production build afterward.

`public/_headers` disables stale caching of the shell/service worker. The generated service worker precaches all public build chunks, including lazy dashboard code, and never caches Supabase, tokens or user data. An updated worker waits for older tabs to close; this avoids swapping assets under a running editor. First visit must be online. Offline changes synchronize while the application is open after reconnecting; no browser background-sync guarantee is made.

## First login and backups

On this origin, legacy `becoming.v1` remains untouched. On first login to each account choose whether to merge that local source or continue with account data. The cloud version is fetched and both sources are archived before applying the choice. Even a populated cloud account gets this choice. Overlapping changes require resolution; migration conflicts survive reload. Different origins cannot read each other's LocalStorage: export JSON from the old origin and import from Settings on the new one.

Import/reset/conflict resolution archive affected versions. Settings lists recovery copies for the active account; download one and use normal JSON import to restore it. If local persistence is full or blocked, the app warns and blocks further cloud writes rather than claiming durability. Export the visible current data. If another browser tab changed the cache, export before reloading to avoid discarding that tab's in-memory edits.

The local cache, Auth session and recovery copies are not encrypted at rest. Logging out retains cache and copies but removes the quick offline-account pointer. Shared-device users should clear the site's browser data after exporting what they need. Local-only records and other accounts are never automatically attached to a new user.

## Verification and remaining live acceptance

Automated checks:

```sh
npm run lint
npm test
npx playwright install chromium
npm run test:browser
npm run build
node scripts/check-supabase.mjs
```

Browser tests use the real Supabase JS client and controlled HTTP Auth/database responses, two isolated browser contexts, and real offline mode. PostgreSQL/PGlite tests enforce actual RLS under `anon` and two authenticated identities. Live anonymous endpoint tests and database policy/grant introspection are also performed. These do not prove real-user email delivery or a signed-in production round trip.

After deploying and configuring the dashboard:

1. Log in on the production URL, edit a non-sensitive test note, reload, and log out/in.
2. Request a password reset, follow the received email, set a new password, then sign in with it. Check expired/used-link behavior too.
3. Visit online once and wait for the service worker. Go offline, edit, reload, confirm the edit remains, reconnect, and check Settings pending count returns to zero.
4. Sign into the same account on a second device: independent date/field edits should merge. Change the same journal entry offline on both, reconnect, and confirm neither side disappears before choosing. Download the recovery copies afterward.
5. Delete a habit on one device while the other is offline: an unchanged copy must not resurrect it; a simultaneous rename must prompt.
6. In a separate account/browser profile, confirm no first-account records appear. Use its own JWT to attempt an HTTP read/update filtered to the first user's ID: no rows or authorization denial. Never exchange real credentials through chat.
7. Confirm manual sync, JSON export/import, reset recovery, mobile Settings, installed PWA offline opening and A4 print output on the actual deployment.

Frontend deployment and the production recovery redirect are complete. Signed-in live saves, session persistence, offline edits/reload, reconnection, manual sync and logout were verified; temporary journal content was removed and the original text restored. Reset-email delivery was confirmed by the user. The user chose not to change the password, so the callback/new-password submission remains untested. A second physical device's synchronization remains unverified. No real user password was requested in chat or altered. See [the live verification record](LIVE_SETUP.md).
