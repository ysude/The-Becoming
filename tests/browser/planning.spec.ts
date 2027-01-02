import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { freshState } from "../../src/lib/storage";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-01T12:00:00Z"));
});

async function enter(page: Page) {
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
    .getByRole("button", { name: "Döngü & haftalık plan", exact: true })
    .click();
}
test("weekly and daily planning persists, imports and shares canonical print actions", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1600, height: 1000 });
  await enter(page);
  await page
    .getByLabel("Haftanın tek odağı", { exact: true })
    .fill("Bu haftanın ölçülebilir çıktısı");
  await page.getByLabel("Planlanan gün", { exact: true }).fill("2027-01-05");
  await page
    .getByRole("button", { name: "Günün aksiyonları", exact: true })
    .click();
  const ice = page.locator(".action-card").filter({
    has: page.getByRole("heading", {
      name: "Bireysel buz · 2 × 40 dk",
      exact: true,
    }),
  });
  await ice.getByRole("checkbox").check();
  await ice.getByText("Gözlem, not & düzenleme", { exact: true }).click();
  await ice.getByRole("button", { name: "10:30–11:50", exact: true }).click();
  await ice
    .getByLabel("Bireysel buz · 2 × 40 dk · gözlem / çıktı / klip", {
      exact: true,
    })
    .fill("Günün teknik gözlemi");
  await page
    .getByLabel("Yeni aksiyon", { exact: true })
    .fill("Takımla küçük teslim");
  await page
    .getByRole("button", { name: "Aksiyonu ekle", exact: true })
    .click();
  await page
    .getByLabel("Bugün ne yaptım, ne öğrendim?", { exact: true })
    .fill("Günün kaydı");
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("becoming.v1")!).actionLogs[
            "routine:ice-tue:2027-01-05"
          ]?.notes,
      ),
    )
    .toBe("Günün teknik gözlemi");
  await page.reload();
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
    .getByRole("button", { name: "Döngü & haftalık plan", exact: true })
    .click();
  await expect(
    page.getByLabel("Haftanın tek odağı", { exact: true }),
  ).toHaveValue("Bu haftanın ölçülebilir çıktısı");
  await page.getByLabel("Planlanan gün", { exact: true }).fill("2027-01-05");
  await page
    .getByRole("button", { name: "Günün aksiyonları", exact: true })
    .click();
  await expect(ice.getByRole("checkbox")).toBeChecked();
  await expect(ice).toContainText("10:30–11:50");
  await expect(
    page.getByRole("heading", { name: "Takımla küçük teslim", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Haftalık plan", exact: true })
    .click();
  await page.screenshot({
    path: "artifacts/planning-week-desktop.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Haftalık çıktı", exact: true })
    .click();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".planning-sheet")).toHaveCount(7);
  await expect(page.locator(".planning-print")).toContainText(
    "Takımla küçük teslim",
  );
  await expect(page.locator(".planning-banner")).toBeHidden();
  const cards = await page.pdf({
    path: "artifacts/planning-week-cards.pdf",
    format: "A4",
    printBackground: true,
  });
  expect(cards.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length).toBe(7);
  await page.emulateMedia({ media: "screen" });
  await page
    .getByRole("button", { name: "Haftalık çalışma defteri", exact: true })
    .click();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".planning-sheet")).toHaveCount(8);
  await expect(page.locator(".planning-print")).toContainText(
    "Günün teknik gözlemi",
  );
  const workbook = await page.pdf({
    path: "artifacts/planning-week-workbook.pdf",
    format: "A4",
    printBackground: true,
  });
  expect(workbook.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length).toBe(
    8,
  );
  expect(errors).toEqual([]);
});

test("review weeks, weekly templates, mobile layout and future journal entries work", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await enter(page);
  await page
    .getByRole("button", { name: "Haftalık şablon", exact: true })
    .click();
  const template = page
    .locator(".routine-editor")
    .filter({ hasText: "Salı sabahı" });
  // Instruction is inside a closed details; choose the stable title and weekday summary instead.
  const tuesday = page
    .locator(".routine-editor")
    .filter({ has: page.locator(".muted", { hasText: "Salı ·" }) });
  await expect(template).toHaveCount(1);
  await tuesday.locator("summary").click();
  await tuesday
    .getByRole("button", { name: "10:30–11:50", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Haftalık plan", exact: true })
    .click();
  await expect(page.locator(".week-day").nth(1)).toContainText("10:30–11:50");
  await page
    .getByRole("combobox", { name: "Döngü haftası", exact: true })
    .selectOption("13");
  await expect(page.locator(".planning-review-banner")).toBeVisible();
  await expect(
    page.locator(".week-action-label").filter({ hasText: "Bireysel buz" }),
  ).toHaveCount(0);
  await expect(
    page.locator(".week-action-label").filter({ hasText: "Eğitmenlik" }),
  ).toHaveCount(3);
  await page
    .getByRole("button", { name: "Yıllık döngüler", exact: true })
    .click();
  await page.screenshot({
    path: "artifacts/planning-cycles-desktop.png",
    fullPage: true,
  });
  await page
    .getByRole("combobox", { name: "Döngü", exact: true })
    .selectOption("q4");
  await page.getByLabel("Planlanan gün", { exact: true }).fill("2028-01-02");
  await page
    .getByRole("button", { name: "Günün aksiyonları", exact: true })
    .click();
  await page
    .getByLabel("Bugün ne yaptım, ne öğrendim?", { exact: true })
    .fill("Son günün değerlendirmesi");
  await page.getByRole("button", { name: "Günlüğüm", exact: true }).click();
  await page
    .getByRole("button", { name: "2 Ocak 2028 · düzenle", exact: true })
    .click();
  await expect(
    page.getByRole("textbox", { name: "Bugün aklımda kalanlar", exact: true }),
  ).toHaveValue("Son günün değerlendirmesi");
  await page
    .getByRole("button", { name: "Döngü & haftalık plan", exact: true })
    .click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await page.screenshot({
    path: "artifacts/planning-week-mobile.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Günün aksiyonları", exact: true })
    .click();
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await page.screenshot({
    path: "artifacts/planning-day-mobile.png",
    fullPage: true,
  });
});

test("legacy JSON imports retain their dates and acquire year planning defaults", async ({
  page,
}) => {
  await enter(page);
  const old: Record<string, unknown> = {
    ...freshState(),
    journal: { "2027-01-01": "Önceki kaydım" },
  };
  for (const key of [
    "cyclePlans",
    "weekPlans",
    "routines",
    "planActions",
    "actionLogs",
  ])
    delete old[key];
  await page
    .getByRole("button", { name: "Veriler & ayarlar", exact: true })
    .click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator('input[type="file"]').setInputFiles({
    name: "legacy.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(old)),
  });
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("becoming.v1") || "null")?.journal[
            "2027-01-01"
          ],
      ),
    )
    .toBe("Önceki kaydım");
  await page
    .getByRole("button", { name: "Döngü & haftalık plan", exact: true })
    .click();
  await expect(page.locator(".week-day").nth(1)).toContainText(
    "Bireysel buz · 2 × 40 dk",
  );
});
