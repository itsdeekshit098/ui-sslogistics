import { expect, test } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";

/**
 * Two things a phone user saw go wrong (Dec 2026), checked on every list:
 * the search field is the same full row everywhere (it was a narrow box on
 * pages whose desktop toolbar wraps it), and a form sheet rises once when
 * opened (a closing copy of it used to fall while it rose). Fully mocked.
 */
test.use({ viewport: { width: 390, height: 844 }, locale: "en-GB" });

const LISTS = [
  "vehicles",
  "drivers",
  "trip-bookings",
  "diesel-records",
  "repair-records",
  "warranty",
  "clients",
  "loans",
  "technicians",
  "entities",
  "bank-accounts",
  "activity-log",
  "sessions",
  "external-trips",
];

for (const path of LISTS) {
  test(`${path}: the search field is the whole row, with the × at its end`, async ({ page }) => {
    await installSmokeMocks(page);
    await page.goto(`/admin/${path}`);
    await page.locator("button[aria-label^='Search']").first().click();
    const row = page.locator('[data-ui="phone-search"][data-open="true"]');
    const field = (await row.locator('[data-ui="input"], [data-ui="combobox"]').first().boundingBox())!;
    const close = (await row.getByRole("button", { name: "Close search" }).boundingBox())!;
    // The page's 16px edge on the left, and only the × after it on the right.
    expect(field.x).toBeLessThan(20);
    expect(close.x - (field.x + field.width)).toBeLessThan(16);
    expect(close.x + close.width).toBeGreaterThan(370);
  });
}

for (const [path, button] of [
  ["warranty", /^Add$/],
  ["vehicles", /^Add$/],
] as const) {
  test(`${path}: the add form's sheet rises once, with nothing falling behind it`, async ({ page }) => {
    await installSmokeMocks(page);
    await page.goto(`/admin/${path}`);
    await page.getByRole("button", { name: button }).first().waitFor();
    await page.evaluate(() => {
      const seen = { copies: 0, dialogs: 0 };
      (window as unknown as { seen: typeof seen }).seen = seen;
      const tick = () => {
        seen.copies = Math.max(seen.copies, document.querySelectorAll('[data-sheet-closing="true"]').length);
        seen.dialogs = Math.max(seen.dialogs, document.querySelectorAll('[role="dialog"]').length);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page.getByRole("button", { name: button }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.waitForTimeout(800);
    const seen = await page.evaluate(() => (window as unknown as { seen: { copies: number; dialogs: number } }).seen);
    expect(seen).toEqual({ copies: 0, dialogs: 1 });
  });
}
