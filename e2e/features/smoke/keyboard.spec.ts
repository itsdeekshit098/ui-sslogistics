import { expect, test, type Locator, type Page } from "@playwright/test";
import { installFullApp } from "../../fixtures/fullApp.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { hiddenByKeyboard, installKeyboard } from "../../support/keyboard";

/**
 * Nothing being typed in is ever behind the phone's keyboard.
 *
 * Presses every button on every page that has something to type in, taps every
 * field of whatever opens, types something that matches nothing (so a list of
 * results shrinks), and looks at where the field and the sheet's buttons are.
 */
const PAGES = [
  "/admin", "/admin/activity-log", "/admin/attendance", "/admin/bank-accounts", "/admin/clients", "/admin/clients/1",
  "/admin/diesel-records", "/admin/drivers", "/admin/entities", "/admin/fundings/1", "/admin/loans", "/admin/loans?tab=fundings",
  "/admin/loans/1", "/admin/repair-records", "/admin/salaries", "/admin/search", "/admin/sessions", "/admin/settings",
  "/admin/technicians", "/admin/trip-bookings", "/admin/vehicles", "/admin/vehicles/1", "/admin/warranty", "/login", "/change-password",
];
const SKIP = /sign out|download|export|csv|^call\b|^vehicle page$/i;
const FIELDS = 'input:not([type="checkbox"], [type="radio"], [type="file"], [type="hidden"], [type="range"], [readonly]):enabled, textarea:enabled';

/** The first size opens things; the others are tried on whatever is open. */
const DEVICES = {
  phone: [{ width: 390, height: 844 }, { width: 375, height: 667 }],
  "tablet and a phone on its side": [{ width: 820, height: 1180 }, { width: 844, height: 390 }],
} as const;

test.describe.configure({ timeout: 120_000 });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await installKeyboard(page);
});

async function settled(page: Page) {
  await expect(page.locator("h1, h2, h3").filter({ visible: true }).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[aria-busy="true"]').filter({ visible: true })).toHaveCount(0);
}

/** The keyboard and the sheet take a moment to settle; a picker scrolls itself into place a little after that. */
async function problemHere(page: Page): Promise<string | null> {
  let problem: string | null = null;
  for (let tries = 0; tries < 14; tries += 1) {
    await page.waitForTimeout(tries === 0 ? 70 : 60);
    problem = await hiddenByKeyboard(page);
    if (!problem) return null;
  }
  return problem;
}

async function tryFields(page: Page, within: Locator, where: string, sizes: readonly { width: number; height: number }[], problems: string[]) {
  const fields = within.locator(FIELDS).filter({ visible: true });
  for (const size of sizes) {
    await page.setViewportSize(size);
    for (let i = 0; i < (await fields.count()); i += 1) {
      const field = fields.nth(i);
      const name = await field.evaluate((el: HTMLInputElement) => el.labels?.[0]?.textContent || el.getAttribute("aria-label") || el.placeholder || el.name, null, { timeout: 1000 }).catch(() => null);
      if (name === null) continue;
      await field.evaluate((el: HTMLElement) => el.focus({ preventScroll: true })).catch(() => {});
      const say = (problem: string) => problems.push(`${size.width}×${size.height} ${where}, "${name}": ${problem}`);
      const before = await problemHere(page);
      if (before) say(before);
      // Only a search is typed in: it is what makes a list shorter.
      if (await field.evaluate((el) => el.matches('[type="search"], [role="combobox"]')).catch(() => false)) {
        await field.fill("zzqq").catch(() => {});
        const after = await problemHere(page);
        if (after) say(`after a search that finds nothing, ${after}`);
        await field.fill("").catch(() => {});
      }
    }
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  }
  await page.setViewportSize(sizes[0]);
}

for (const [device, sizes] of Object.entries(DEVICES)) {
  test.describe(`typing on a ${device}`, () => {
    for (const path of PAGES) {
      test(path, async ({ page }) => {
        const problems: string[] = [];
        await installFullApp(page, "superadmin");
        await page.setViewportSize(sizes[0]);
        const fresh = async () => {
          await page.goto(path, { waitUntil: "load" });
          await settled(page);
        };
        await fresh();
        const address = page.url();
        await tryFields(page, page.locator("body"), "the page", sizes, problems);

        const buttons = page.locator("main button:enabled, main [role=button], header button:enabled").filter({ visible: true });
        const opened = page.locator('[role="dialog"]').filter({ visible: true });
        const menu = page.locator('[role="menuitem"]').filter({ visible: true });
        const nameOf = (el: Locator) => el.evaluate((node) => (node.getAttribute("aria-label") ?? node.textContent ?? "").trim().slice(0, 50), null, { timeout: 1000 }).catch(() => "");
        const press = async (el: Locator) => {
          await el.click({ timeout: 1500 }).catch(() => {});
          await page.waitForTimeout(80);
          await expect(page.locator('[role="dialog"] [aria-busy="true"]').filter({ visible: true })).toHaveCount(0);
        };
        const look = async (name: string) => {
          if (!(await opened.count())) return;
          if (await opened.locator(FIELDS).filter({ visible: true }).count()) return tryFields(page, opened.last(), name, sizes, problems);
          // A sheet about one record: its own buttons open the forms ("Add advance").
          const inside = opened.last().locator("button:enabled").filter({ visible: true });
          const names = await inside.evaluateAll((all) => all.map((b) => (b.getAttribute("aria-label") ?? b.textContent ?? "").trim().slice(0, 50)));
          for (let k = 0; k < Math.min(names.length, 12); k += 1) {
            if (SKIP.test(names[k]) || /^(close|cancel|ok|done)$/i.test(names[k])) continue;
            await press(inside.nth(k));
            if (page.url() !== address) return;
            if (!(await opened.locator(FIELDS).filter({ visible: true }).count())) continue;
            await tryFields(page, opened.last(), `${name} › ${names[k]}`, sizes, problems);
            return;
          }
        };
        const away = async () => {
          if (page.url() !== address || (await opened.count()) || (await menu.count())) await fresh();
        };

        const seen = new Set<string>();
        for (let i = 0; i < Math.min(await buttons.count(), 40); i += 1) {
          const name = await nameOf(buttons.nth(i));
          const kind = name.replace(/^((?:more )?actions? (?:for|on)).*/i, "$1");
          if (SKIP.test(name) || seen.has(kind)) continue;
          seen.add(kind);
          await press(buttons.nth(i));
          const items = await menu.count();
          for (let k = 0; k < items; k += 1) {
            if (!(await menu.count())) {
              await away();
              await press(buttons.nth(i));
            }
            const item = await nameOf(menu.nth(k));
            if (SKIP.test(item)) continue;
            await press(menu.nth(k));
            await look(`${name} › ${item}`);
          }
          if (!items) await look(name);
          await away();
        }
        expect([...new Set(problems)]).toEqual([]);
      });
    }
  });
}

test("choosing a driver: a search that finds one name keeps the box, the name and the button in view", async ({ page }) => {
  const names = ["Bhaskar", "Imran Pasha", "Murali", "Naresh", "Prasad", "Ravi Kumar", "Salman", "Suresh", "Venkat", "Yadagiri"];
  await installSmokeMocks(page);
  await page.route(/\/api\/drivers(\?|$)/, (r) =>
    r.fulfill({ json: successfulJson({ total: names.length, data: names.map((name, i) => ({ id: i + 1, name, phone: "9876543210", place: "Medchal", dl_number: null, photo_url: null, is_active: true, created_at: "", updated_at: "" })) }) }),
  );
  await page.route("**/api/trip-bookings/busy-drivers?*", (r) => r.fulfill({ json: successfulJson({ busy: [] }) }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/admin");
  await page.getByTestId("home-assign-driver").click();
  const sheet = page.getByRole("dialog", { name: "Choose a driver" });
  const search = sheet.getByRole("searchbox", { name: "Search drivers" });
  await search.click();
  await expect(page.locator("html")).toHaveAttribute("data-keyboard", "open");
  const top = async () => (await search.boundingBox())!.y;
  const before = await top();
  await search.fill("Mur");
  await expect(sheet.getByRole("radio")).toHaveCount(1);
  expect(await hiddenByKeyboard(page)).toBeNull();
  // The box does not jump while someone is typing in it.
  expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(1);
  const keyboard = (await page.locator("#pretend-keyboard").boundingBox())!.y;
  for (const part of [sheet.getByRole("radio"), sheet.getByTestId("assign-driver-save")]) {
    const box = (await part.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(keyboard);
  }
  // Picked with the keyboard still up, then the keyboard goes and the sheet is itself again.
  await sheet.getByRole("radio", { name: /Murali/ }).click();
  await expect(sheet.getByTestId("assign-driver-save")).toBeEnabled();
  await search.blur();
  await expect(page.locator("html")).not.toHaveAttribute("data-keyboard");
});
