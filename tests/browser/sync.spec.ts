import { expect, test } from "@playwright/test";
import type { BrowserContext, Page } from "@playwright/test";
import { freshState } from "../../src/lib/storage";
import type { AppState } from "../../src/types";
// Keep date-keyed fixtures deterministic as the real calendar advances.
test.beforeEach(async ({ context }) => {
  await context.clock.setFixedTime(new Date("2027-01-01T12:00:00Z"));
});
const uid = "10000000-0000-4000-8000-000000000001";
const offlineContexts = new WeakSet<BrowserContext>();
async function offline(context: BrowserContext, value: boolean) {
  if (value) offlineContexts.add(context);
  else offlineContexts.delete(context);
  await context.setOffline(value);
}
const user = {
  id: uid,
  aud: "authenticated",
  role: "authenticated",
  email: "browser@example.invalid",
  app_metadata: { provider: "email" },
  user_metadata: {},
  created_at: "2026-12-29T00:00:00Z",
};
function session() {
  const encode = (v: unknown) =>
    Buffer.from(JSON.stringify(v)).toString("base64url");
  return {
    access_token: `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: uid, role: "authenticated", exp: Math.floor(Date.now() / 1000) + 3600 })}.fixture`,
    refresh_token: "fixture-refresh",
    token_type: "bearer",
    expires_in: 3600,
    user,
  };
}
function server() {
  let row: { payload: AppState; revision: number } | null = null;
  const receipts = new Map<string, unknown>();
  let recoveryRequest = false,
    passwordUpdated = false;
  return {
    get row() {
      return row;
    },
    get recovered() {
      return recoveryRequest;
    },
    get updated() {
      return passwordUpdated;
    },
    async attach(context: BrowserContext) {
      await context.route("https://sync-test.supabase.co/**", async (route) => {
        if (offlineContexts.has(context)) {
          await route.abort("internetdisconnected");
          return;
        }
        const path = new URL(route.request().url()).pathname;
        let data: unknown = {},
          status = 200;
        if (path.endsWith("/token")) data = session();
        else if (path.endsWith("/user")) {
          passwordUpdated = route.request().method() === "PUT";
          data = user;
        } else if (path.endsWith("/recover")) {
          recoveryRequest = true;
          data = {};
        } else if (path.endsWith("/logout")) data = {};
        else if (path.includes("/rest/v1/becoming_states"))
          data = row ? [row] : [];
        else if (path.endsWith("/rpc/sync_becoming_state")) {
          const body = route.request().postDataJSON();
          if (receipts.has(body.mutation_id))
            data = receipts.get(body.mutation_id);
          else if (body.expected_revision !== (row?.revision || 0)) {
            status = 409;
            data = { code: "40001", message: "stale revision" };
          } else {
            row = {
              payload: body.new_payload,
              revision: (row?.revision || 0) + 1,
            };
            data = row;
            receipts.set(body.mutation_id, data);
          }
        } else {
          status = 404;
          data = { message: "Unexpected test endpoint" };
        }
        await route.fulfill({
          status,
          contentType: "application/json",
          body: JSON.stringify(data),
        });
      });
    },
  };
}
async function login(page: Page, wait = true) {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Kişisel alana giriş", exact: true })
    .click();
  await page.getByLabel("E-posta", { exact: true }).fill(user.email);
  await page
    .getByLabel("Şifre", { exact: true })
    .fill("fictional-test-password");
  await page
    .getByRole("button", { name: "Kişisel alanıma gir", exact: true })
    .click();
  if (wait)
    await expect(
      page.getByRole("button", { name: "Günlüğüm", exact: true }),
    ).toBeVisible();
}
async function journal(page: Page, value: string) {
  await page.getByRole("button", { name: "Günlüğüm", exact: true }).click();
  await page.getByLabel("Bugün aklımda kalanlar").fill(value);
}
test("explicit cached-account access works without a session or migration network access", async ({
  page,
  context,
}) => {
  const remote = server();
  await remote.attach(context);
  const data = { ...freshState(), journal: { "2027-01-01": "cached account" } };
  await context.addInitScript(
    ({ data, uid }) => {
      localStorage.setItem("becoming.last-account", uid);
      localStorage.setItem(
        `becoming.cloud.v1.${uid}`,
        JSON.stringify({ data, base: data, revision: 1, dirty: false }),
      );
      localStorage.setItem(
        "becoming.v1",
        JSON.stringify({
          ...data,
          journal: { "2027-01-01": "separate guest" },
        }),
      );
    },
    { data, uid },
  );
  await page.goto("/");
  await page
    .getByRole("button", { name: "Kişisel alana giriş", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Son hesabımı çevrimdışı aç", exact: true })
    .click();
  await page.getByRole("button", { name: "Günlüğüm", exact: true }).click();
  await expect(page.getByLabel("Bugün aklımda kalanlar")).toHaveValue(
    "cached account",
  );
  await journal(page, "offline without session");
  expect(remote.row).toBeNull();
});
test("login, session reload, Settings diagnostics, manual sync and logout", async ({
  page,
  context,
}) => {
  const remote = server();
  await remote.attach(context);
  await login(page);
  await journal(page, "persisted note");
  await expect
    .poll(() => remote.row?.payload.journal["2027-01-01"])
    .toBe("persisted note");
  await page.reload();
  await page.getByRole("button", { name: "Günlüğüm", exact: true }).click();
  await expect(page.getByLabel("Bugün aklımda kalanlar")).toHaveValue(
    "persisted note",
  );
  await page
    .getByRole("button", { name: "Veriler & ayarlar", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Hesap & eşitleme" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Şimdi eşitle", exact: true }).click();
  await expect(page.getByText(/Bekleyen kayıt: 0/)).toBeVisible();
  await page
    .getByRole("button", { name: "Çıkış yap", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("button", { name: "Kişisel alana giriş", exact: true }),
  ).toBeVisible();
});
test("offline reload and edit then reconnect synchronizes the durable outbox", async ({
  page,
  context,
}) => {
  const remote = server();
  await remote.attach(context);
  await login(page);
  await journal(page, "online");
  await expect
    .poll(() => remote.row?.payload.journal["2027-01-01"])
    .toBe("online");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await offline(context, true);
  await journal(page, "offline edit");
  await page.reload();
  // Expired sessions can instead use the explicit cached-account entry.
  await page.getByRole("button", { name: "Günlüğüm", exact: true }).click();
  await expect(page.getByLabel("Bugün aklımda kalanlar")).toHaveValue(
    "offline edit",
  );
  await offline(context, false);
  await expect
    .poll(() => remote.row?.payload.journal["2027-01-01"], { timeout: 15000 })
    .toBe("offline edit");
});
test("two devices preserve a conflict and archive both sides before resolution", async ({
  browser,
}) => {
  const a = await browser.newContext(),
    b = await browser.newContext();
  try {
    await a.clock.setFixedTime(new Date("2027-01-01T12:00:00Z"));
    await b.clock.setFixedTime(new Date("2027-01-01T12:00:00Z"));
    const remote = server();
    await remote.attach(a);
    await remote.attach(b);
    const first = await a.newPage(),
      second = await b.newPage();
    await login(first);
    await journal(first, "base");
    await expect
      .poll(() => remote.row?.payload.journal["2027-01-01"])
      .toBe("base");
    await login(second);
    await offline(b, true);
    await journal(second, "device B");
    await journal(first, "device A");
    await expect
      .poll(() => remote.row?.payload.journal["2027-01-01"])
      .toBe("device A");
    await offline(b, false);
    await expect(
      second.getByRole("heading", { name: "İki cihaz aynı kaydı değiştirdi." }),
    ).toBeVisible();
    await second
      .getByRole("button", {
        name: "Çakışan alanlarda bu cihazı kullan",
        exact: true,
      })
      .click();
    await expect
      .poll(() => remote.row?.payload.journal["2027-01-01"], { timeout: 15000 })
      .toBe("device B");
    await second
      .getByRole("button", { name: "Veriler & ayarlar", exact: true })
      .click();
    await expect(second.getByText("Kurtarma kopyaları (2)")).toBeVisible();
  } finally {
    await a.close();
    await b.close();
  }
});
test("password recovery request and callback update", async ({
  page,
  context,
}) => {
  const remote = server();
  await remote.attach(context);
  await page.goto("/");
  await page
    .getByRole("button", { name: "Kişisel alana giriş", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Şifremi unuttum", exact: true })
    .click();
  await page.getByLabel("E-posta", { exact: true }).fill(user.email);
  await page
    .getByRole("button", { name: "Yenileme bağlantısı gönder", exact: true })
    .click();
  await expect.poll(() => remote.recovered).toBe(true);
  const s = session();
  await page.goto(
    `/?recovery=1#access_token=${s.access_token}&refresh_token=${s.refresh_token}&expires_in=3600&token_type=bearer&type=recovery`,
  );
  await expect(
    page.getByRole("heading", { name: "Yeni şifreni belirle." }),
  ).toBeVisible();
  await page
    .getByLabel("Şifre", { exact: true })
    .fill("fictional-new-password");
  await page
    .getByRole("button", { name: "Yeni şifreyi kaydet", exact: true })
    .click();
  await expect.poll(() => remote.updated).toBe(true);
  await expect(
    page.getByRole("button", { name: "Günlüğüm", exact: true }),
  ).toBeVisible();
});
test("first-login migration preserves the local source and existing cloud records", async ({
  page,
  context,
}) => {
  const remote = server();
  await remote.attach(context);
  await login(page);
  await journal(page, "cloud note");
  await expect
    .poll(() => remote.row?.payload.journal["2027-01-01"])
    .toBe("cloud note");
  await page
    .getByRole("button", { name: "Çıkış yap", exact: true })
    .first()
    .click();
  const local = freshState();
  local.journal["2027-01-02"] = "legacy note";
  await page.evaluate(
    (data) => localStorage.setItem("becoming.v1", JSON.stringify(data)),
    local,
  );
  await login(page, false); // Workspace deliberately waits for the migration choice.
  await page
    .getByRole("button", { name: "Yerel verimi bu hesaba aktar", exact: true })
    .click();
  await expect
    .poll(() => remote.row?.payload.journal["2027-01-02"])
    .toBe("legacy note");
  expect(remote.row?.payload.journal["2027-01-01"]).toBe("cloud note");
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("becoming.v1")!).journal["2027-01-02"],
    ),
  ).toBe("legacy note");
});
test("local mode remains usable on mobile, backs up reset, and prints canonical cards", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Kişisel alana giriş", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Bu cihazda hesap olmadan devam et",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", { name: "Menüyü aç / kapat", exact: true })
    .click();
  await journal(page, "local only");
  await page
    .getByRole("button", { name: "Menüyü aç / kapat", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Veriler & ayarlar", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Hesap & eşitleme" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "artifacts/settings-mobile.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({
    path: "artifacts/settings-desktop.png",
    fullPage: true,
  });
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("button", { name: "Hesap verilerimi sıfırla", exact: true })
    .click();
  await expect(page.getByText("Kurtarma kopyaları (1)")).toBeVisible();
  await page
    .getByRole("button", { name: "Yazdırılabilirler", exact: true })
    .click();
  await page.emulateMedia({ media: "print" });
  await expect(
    page.locator(".print-document .print-day").first(),
  ).toBeVisible();
  expect(await page.locator(".print-document .print-day").count()).toBe(90);
  const cards = await page.pdf({
    path: "artifacts/daily-cards-browser-check.pdf",
    format: "A4",
    printBackground: true,
  });
  expect(cards.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length).toBe(45);
  await page.emulateMedia({ media: "screen" });
  await page
    .getByRole("button", { name: "Tam çalışma defteri", exact: true })
    .click();
  await page.emulateMedia({ media: "print" });
  expect(await page.locator(".print-document .review-page").count()).toBe(13);
  expect(await page.locator(".print-document .print-cover").count()).toBe(1);
  const workbook = await page.pdf({
    path: "artifacts/workbook-browser-check.pdf",
    format: "A4",
    printBackground: true,
  });
  expect(
    workbook.toString("latin1").match(/\/Type\s*\/Page\b/g)!.length,
  ).toBeGreaterThanOrEqual(104);
});
