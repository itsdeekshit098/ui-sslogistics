import { existsSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { canRoleAccessPage, type UserRole } from "@/lib/routePermissions";
import { installFullApp, type AppState } from "../../fixtures/fullApp.fixtures";

/**
 * Opens every page of the app as every role, with awkward records, with none,
 * and with the server failing, from the narrowest phone to a wide desktop.
 * It looks for what nobody should ever see: a crash, a console error, a page
 * that scrolls sideways, "undefined" or "NaN" on screen, a control with no
 * name, a failed load that says nothing.
 *
 * A new page must be added to PAGES; the first test fails until it is.
 */
const PAGES = [
  "/admin", "/admin/activity-log", "/admin/attendance", "/admin/bank-accounts", "/admin/clients", "/admin/clients/1", "/admin/clients/2",
  "/admin/diesel-records", "/admin/diesel-records?vehicle_id=1", "/admin/drivers", "/admin/entities",
  "/admin/fundings/1", "/admin/fundings/2", "/admin/loans", "/admin/loans?tab=fundings", "/admin/loans/1", "/admin/loans/2",
  "/admin/notifications", "/admin/notifications/settings", "/admin/repair-records", "/admin/salaries", "/admin/search", "/admin/search?q=ravi",
  "/admin/sessions", "/admin/settings", "/admin/technicians", "/admin/trip-bookings",
  "/admin/vehicle-owners", "/admin/vehicles", "/admin/vehicles/1", "/admin/vehicles/2", "/admin/warranty",
];
const PUBLIC_PAGES = ["/", "/login", "/maintenance", "/privacy", "/unauthorized", "/version"];
/** Covered by their own specs, or a developer's page. */
const ELSEWHERE = ["/change-password", "/admin/ui-library", "/admin/ui-library/frame"];
/** Old addresses, and pages not finished yet (next.config.ts), that only send people on. */
const MOVED: Record<string, string> = {
  "/admin/external-trips": "/admin/trip-bookings",
  "/admin/trip-sheets": "/admin",
  "/admin/trip-sheets/new": "/admin",
  "/admin/reports": "/admin",
};

/** Leaves the page, or hands the browser a file. */
const SKIP = /sign out|download|export|csv|^call\b|^vehicle page$/i;

const WIDTHS = [1440, 1024, 768, 430, 390, 320];
const axePath = createRequire(join(process.cwd(), "package.json")).resolve("axe-core/axe.min.js");

// A slow machine (GitHub's) loads each page for the first time in here.
test.describe.configure({ timeout: 90_000 });

/** Colours are read as they end up, so nothing here fades or slides. */
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const still = document.createElement("style");
    still.textContent = "*, *::before, *::after { transition: none !important; animation-duration: 0.001s !important; animation-delay: 0s !important; }";
    const add = () => document.head?.append(still);
    if (document.head) add();
    else new MutationObserver((_, seen) => { if (document.head) { add(); seen.disconnect(); } }).observe(document, { childList: true, subtree: true });
  });
});

/** Every folder under src/app that has a page, as its address. */
function pagesOnDisk(dir = "src/app", address = ""): string[] {
  const here = existsSync(join(dir, "page.tsx")) ? [address || "/"] : [];
  return here.concat(
    readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name !== "api")
      .flatMap((entry) => pagesOnDisk(join(dir, entry.name), entry.name.startsWith("(") ? address : `${address}/${entry.name}`)),
  );
}

/** Ignored: the browser's own line for each failed answer, which the failing state causes on purpose. */
function watchErrors(page: Page, state: AppState): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    if (state === "failing" && msg.text().startsWith("Failed to load resource")) return;
    errors.push(`console: ${msg.text().slice(0, 300)}`);
  });
  page.on("pageerror", (error) => errors.push(`crash: ${error.message}`));
  return errors;
}

async function settled(page: Page) {
  await expect(page.locator("h1, h2, h3").filter({ visible: true }).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[aria-busy="true"]').filter({ visible: true })).toHaveCount(0);
  // Entry fades change every colour for a moment; endless ones (a spinner) are left out.
  await page.evaluate(() =>
    Promise.allSettled(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished)),
  );
}

/** A dialog's form may still be downloading, and it slides in. */
async function settledDialog(page: Page) {
  await expect(page).toHaveTitle(/./);
  await expect(page.locator('[role="dialog"] [aria-busy="true"]').filter({ visible: true })).toHaveCount(0);
  await page.evaluate(() =>
    Promise.allSettled(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished)),
  );
}

/** What is wrong with the page as drawn at its current width. */
async function problemsOnScreen(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const found: string[] = [];
    // The public page's partner logos slide past the edges on purpose. A box that scrolls by itself (a wide table) may hold wider content; nothing else may.
    const mayScroll = (el: Element | null): boolean =>
      el !== null && el !== document.documentElement && (/auto|scroll/.test(getComputedStyle(el).overflowX) && el !== document.body ? true : mayScroll(el.parentElement));
    const wide = [...document.querySelectorAll("body *")].filter((el) => {
      // Only what someone reads or uses: a soft glow may bleed off the edge.
      const own = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
      if (!own && !el.matches("a, button, input, textarea, select, img")) return false;
      const box = el.getBoundingClientRect();
      if (box.width <= 1 || box.height <= 1 || box.left >= window.innerWidth || box.right <= window.innerWidth + 1) return false;
      return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !el.closest("[aria-hidden='true'], #partners") && !mayScroll(el.parentElement);
    });
    if (document.documentElement.scrollWidth > window.innerWidth) found.push("the page scrolls sideways");
    if (wide.length) {
      const el = wide[wide.length - 1];
      found.push(`runs off the right edge: ${el.tagName} "${(el.textContent ?? "").slice(0, 60)}" ${el.className}`);
    }
    const nonsense = document.body.innerText.match(/.{0,30}(\bundefined\b|\bnull\b|\bNaN\b|Invalid Date|\[object Object\]).{0,20}/);
    if (nonsense) found.push(`shows "${nonsense[0]}"`);
    return found;
  });
}

async function atEveryWidth(page: Page, problems: string[]) {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 850 });
    await settled(page);
    for (const problem of await problemsOnScreen(page)) problems.push(`${width}px: ${problem}`);
  }
}

/** Names, labels, roles and contrast, by axe's own rules. */
async function accessibility(page: Page, problems: string[], label: string) {
  await settledDialog(page);
  await page.mouse.move(0, 0); // A pressed button is still pointed at, in its hover colour.
  if (!(await page.evaluate(() => "axe" in window))) await page.addScriptTag({ path: axePath });
  const found = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (c: Document, o: object) => Promise<{ violations: { id: string; nodes: { html: string; any: { message: string }[] }[] }[] }> } }).axe;
    const { violations } = await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"], resultTypes: ["violations"], rules: { "document-title": { enabled: false } } }); // settledDialog() checks the title: it is away for a moment as an address changes.
    return violations.map((v) => `${v.id} ×${v.nodes.length}: ${v.nodes[0].html.slice(0, 160)} ${v.nodes[0].any[0]?.message.slice(0, 160) ?? ""}`);
  });
  for (const problem of found) problems.push(`${label}: ${problem}`);
}

test("every page of the app is in this sweep", () => {
  const listed = [...PAGES, ...PUBLIC_PAGES, ...ELSEWHERE, ...Object.keys(MOVED)].map((path) => path.split("?")[0].replace(/\/\d+$/, "/[id]"));
  expect(pagesOnDisk().filter((path) => !listed.includes(path))).toEqual([]);
});

for (const [from, to] of Object.entries(MOVED)) {
  test(`${from} sends people on`, async ({ page }) => {
    await installFullApp(page, "superadmin");
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to}$`));
  });
}

for (const state of ["full", "empty", "failing"] as const) {
  test.describe(`${state} data`, () => {
    for (const path of PAGES) {
      test(`${path} is sound at every width`, async ({ page }) => {
        const problems = watchErrors(page, state);
        const api = await installFullApp(page, "superadmin", state);
        await page.goto(path, { waitUntil: "load" });
        await settled(page);
        if (state === "failing" && /^\/admin\/(?!search|settings)/.test(path)) {
          await expect(page.getByRole("button", { name: /try again/i }).filter({ visible: true }).first(), "a failed load offers Try again").toBeVisible();
        }
        if (state === "full") await accessibility(page, problems, "desktop");
        await atEveryWidth(page, problems);
        if (state === "full") {
          await page.setViewportSize({ width: 390, height: 850 });
          await accessibility(page, problems, "phone");
          await page.emulateMedia({ colorScheme: "dark" });
          await expect(page.locator("html")).toHaveClass(/dark/);
          await accessibility(page, problems, "phone, dark");
          await page.setViewportSize({ width: 1280, height: 850 });
          await accessibility(page, problems, "desktop, dark");
        }
        expect([...problems, ...api.unknown.map((read) => `unknown read ${read}`)]).toEqual([]);
        expect(api.writes, "opening a page saves nothing").toHaveLength(0);
      });
    }
  });
}

/**
 * Presses every button on every page and looks at whatever opens: a form, a
 * sheet, a menu. Then presses the form's own Save while it is empty. Saves are
 * refused by the pretend server, so this can press anything.
 */
for (const [device, width] of [["phone", 390], ["desktop", 1280]] as const) {
  test.describe(`everything that opens, on a ${device}`, () => {
    // Firms & owners answers at its old address too.
    for (const path of PAGES.filter((p) => p !== "/admin/vehicle-owners")) {
      test(path, async ({ page }) => {
        const problems = watchErrors(page, "failing");
        const api = await installFullApp(page, "superadmin");
        await page.setViewportSize({ width, height: 850 });
        await page.goto(path, { waitUntil: "load" });
        await settled(page);
        const address = page.url();
        const buttons = page.locator("main button:enabled, main [role=button], header button:enabled").filter({ visible: true });
        const opened = page.locator('[role="dialog"], [role="alertdialog"], [role="menu"]').filter({ visible: true });
        const items = opened.locator('[role="menuitem"]').filter({ visible: true });
        const nameOf = (el: Locator) => el.evaluate((node) => (node.getAttribute("aria-label") ?? node.textContent ?? "").trim().slice(0, 50)).catch(() => "");

        const press = async (el: Locator) => {
          await el.click({ timeout: 1500 }).catch(() => {});
          // What it opens may be code that is still downloading.
          await page.waitForTimeout(60);
        };
        const inspect = async (name: string) => {
          await settledDialog(page);
          for (const problem of await problemsOnScreen(page)) problems.push(`"${name}": ${problem}`);
          await accessibility(page, problems, `"${name}"`);
          const save = opened.last().locator('button[type="submit"]:enabled').first();
          if (!(await save.isVisible().catch(() => false))) return;
          await press(save);
          if (await opened.count()) await accessibility(page, problems, `"${name}" saved while empty`);
        };
        const closeAll = async () => {
          for (let tries = 0; tries < 4 && (await opened.count()); tries += 1) {
            const before = await opened.count();
            await page.keyboard.press("Escape");
            await expect.poll(() => opened.count(), { timeout: 400, intervals: [20, 40, 80] }).toBeLessThan(before).catch(() => {});
          }
          if (page.url() === address && !(await opened.count())) return;
          await page.goto(address, { waitUntil: "load" });
          await settled(page);
        };

        const seen = new Set<string>();
        for (let i = 0; i < Math.min(await buttons.count(), 40); i += 1) {
          const button = buttons.nth(i);
          const name = await nameOf(button);
          // Another row's menu is the same menu.
          const kind = name.replace(/^((?:more )?actions? (?:for|on)).*/i, "$1");
          if (SKIP.test(name) || seen.has(kind)) continue;
          seen.add(kind);
          await press(button);
          if (!(await opened.count())) {
            if (page.url() !== address) await closeAll();
            continue;
          }
          await inspect(name);
          const inside = await items.count();
          for (let k = 0; k < inside; k += 1) {
            if (!(await items.count())) {
              await closeAll();
              await press(button);
            }
            const item = await nameOf(items.nth(k));
            if (SKIP.test(item)) continue;
            await press(items.nth(k));
            if (await opened.count()) await inspect(`${name} › ${item}`);
          }
          await closeAll();
        }
        expect([...new Set(problems), ...api.unknown.map((read) => `unknown read ${read}`)]).toEqual([]);
      });
    }
  });
}

for (const role of ["admin", "staff", "driver"] satisfies UserRole[]) {
  test.describe(`as ${role}`, () => {
    // Pages a role may not open are turned away before they exist (test/utils/supabase/middlewareRoles.test.ts).
    for (const path of PAGES.filter((p) => canRoleAccessPage(p.split("?")[0], role))) {
      test(`${path} opens and asks for nothing it may not have`, async ({ page }) => {
        const problems = watchErrors(page, "full");
        await installFullApp(page, role);
        await page.setViewportSize({ width: 390, height: 850 });
        await page.goto(path, { waitUntil: "load" });
        await settled(page);
        for (const width of [390, 1280]) {
          await page.setViewportSize({ width, height: 850 });
          await settled(page);
          for (const problem of await problemsOnScreen(page)) problems.push(`${width}px: ${problem}`);
        }
        expect(problems).toEqual([]);
      });
    }
  });
}

for (const path of PUBLIC_PAGES) {
  test(`${path} is sound at every width, signed out`, async ({ page }) => {
    const problems = watchErrors(page, "failing");
    await page.route("**/api/**", (route) =>
      route.request().url().includes("stream")
        ? route.fulfill({ contentType: "text/event-stream", body: "" })
        : route.fulfill({ status: 401, json: { success: false, error: "Not signed in", code: "SESSION_INVALID" } }),
    );
    await page.goto(path, { waitUntil: "load" });
    await settled(page);
    await accessibility(page, problems, "desktop");
    await atEveryWidth(page, problems);
    await accessibility(page, problems, "phone");
    expect(problems).toEqual([]);
  });
}
