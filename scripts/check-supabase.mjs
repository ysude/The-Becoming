import { readFile } from "node:fs/promises";
// Public client configuration only; no admin credentials are needed.
const content = await readFile(
  new URL("../.env.local", import.meta.url),
  "utf8",
);
const config = Object.fromEntries(
  content
    .split(/\r?\n/)
    .filter((line) => line.includes("="))
    .map((line) => {
      const index = line.indexOf("=");
      return [line.slice(0, index), line.slice(index + 1).trim()];
    }),
);
const url = config.VITE_SUPABASE_URL;
const headers = {
  apikey: config.VITE_SUPABASE_PUBLISHABLE_KEY,
  "Content-Type": "application/json",
};
const settings = await fetch(`${url}/auth/v1/settings`, { headers });
if (!settings.ok) throw new Error(`Auth settings failed: ${settings.status}`);
const auth = await settings.json();
const table = await fetch(`${url}/rest/v1/becoming_states?select=user_id`, {
  headers,
});
const save = await fetch(`${url}/rest/v1/rpc/save_becoming_state`, {
  method: "POST",
  headers,
  body: JSON.stringify({
    new_payload: { version: 1 },
    expected_revision: 0,
    expected_user_id: "10000000-0000-4000-8000-000000000001",
  }),
});
const receipts = await fetch(
  `${url}/rest/v1/becoming_sync_receipts?select=revision`,
  { headers },
);
const sync = await fetch(`${url}/rest/v1/rpc/sync_becoming_state`, {
  method: "POST",
  headers,
  body: JSON.stringify({
    new_payload: { version: 1 },
    expected_revision: 0,
    expected_user_id: "10000000-0000-4000-8000-000000000001",
    mutation_id: "20000000-0000-4000-8000-000000000001",
  }),
});
const denied = (response) => [401, 403].includes(response.status);
console.log(
  JSON.stringify(
    {
      authReachable: true,
      emailAuthEnabled: auth.external?.email,
      signupsDisabled: auth.disable_signup,
      anonymousReadDenied: denied(table),
      anonymousSaveDenied: denied(save),
      anonymousReceiptsDenied: denied(receipts),
      anonymousSyncDenied: denied(sync),
    },
    null,
    2,
  ),
);
if (![table, save, receipts, sync].every(denied))
  throw new Error("Anonymous access is unexpectedly allowed.");
