import { test, expect, type Page } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";

/**
 * Attendance on a phone: the Save bar is docked above the bottom bar and never
 * covers a row, says what it will do in words, keeps a failure on screen with
 * a retry, and names wrap instead of ending in "…". Fully mocked.
 */
const drivers = [
  { driver_id: 1, name: "Balaraju Mallikarjun Venkata", shifts: [], status: "HOLIDAY", shift_count: 2 },
  { driver_id: 2, name: "Mohammed Abdul Rahman", shifts: ["A", "B", "C"], status: null, shift_count: 3 },
  { driver_id: 3, name: "Narsimha Rao Gundu", shifts: [], status: "ABSENT", shift_count: 3 },
  { driver_id: 4, name: "Pavan Kalyan Reddy", shifts: [], status: "PRESENT", shift_count: 3, pay_type: "PER_TRIP" },
  { driver_id: 5, name: "Ravi Teja Yadav", shifts: ["A", "B", "C"], status: null, shift_count: 3 },
  { driver_id: 6, name: "Srinivas Goud", shifts: ["A", "B", "C"], status: null, shift_count: 3 },
  { driver_id: 7, name: "Venkatesh P", shifts: [], status: null, shift_count: 3 },
].map((d) => ({ is_active: true, pay_type: "MONTHLY", place: null, previous: null, ...d }));

async function mockDay(page: Page, save: { fail: boolean }) {
  await installSmokeMocks(page);
  await page.route("**/api/driver-attendance**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname !== "/api/driver-attendance" || url.searchParams.has("month")) return route.fallback();
    if (route.request().method() === "PUT" && save.fail) {
      return route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ success: false, error: "Couldn't save attendance" }),
      });
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        data: { date: "2026-12-05", today: "2026-12-05", editable: true, drivers },
      }),
    });
  });
}

test.describe("attendance on a phone", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test("the Save bar sits above the bottom bar, never over the last row, and retries after a failure", async ({ page }) => {
    const save = { fail: true };
    await mockDay(page, save);
    await page.goto("/admin/attendance");
    await page.getByTestId("attendance-row-7").waitFor();

    // Mark the last driver: the bar appears, and that row is still in view above it.
    await page.getByRole("button", { name: "Full day, Venkatesh P" }).click();
    const bar = page.getByTestId("attendance-save-bar");
    await expect(bar).toContainText("1 unsaved change");
    await expect(bar.getByRole("button", { name: "Discard" })).toBeVisible();

    await page.getByTestId("admin-main").evaluate((main) => (main.scrollTop = main.scrollHeight));
    // Measure where it settles, not mid slide-in.
    await bar.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const barBox = await bar.boundingBox();
    const navBox = await page.getByTestId("admin-bottom-nav").boundingBox();
    const lastRow = await page.getByTestId("attendance-row-7").boundingBox();
    expect(barBox && navBox && lastRow).toBeTruthy();
    // A card on the page's 16px edges, just above the bottom bar.
    expect(barBox!.x).toBe(16);
    expect(barBox!.width).toBe(360 - 32);
    expect(barBox!.y + barBox!.height).toBeLessThanOrEqual(navBox!.y);
    expect(navBox!.y - (barBox!.y + barBox!.height)).toBeLessThanOrEqual(16);
    expect(lastRow!.y + lastRow!.height).toBeLessThanOrEqual(barBox!.y);

    await page.getByTestId("attendance-save-btn").click();
    await expect(bar.getByRole("alert")).toHaveText("Couldn't save attendance");
    await expect(page.getByTestId("attendance-save-btn")).toHaveText("Try again");

    save.fail = false;
    await page.getByTestId("attendance-save-btn").click();
    await expect(bar.getByRole("status")).toHaveText("Saved for Sat, 5 Dec");
  });

  for (const width of [320, 390]) {
    test(`every mark button is itself at least 44px tall at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await mockDay(page, { fail: false });
      await page.goto("/admin/attendance");
      const marks = page.locator("main").getByRole("button", { name: /^(Full day.*|Present.*|Shift [ABC]|Off and more .*|Clear .*)$/ });
      await expect(marks.first()).toBeVisible();
      const heights = await marks.evaluateAll((all) => all.map((b) => [b.textContent, b.getBoundingClientRect().height] as const));
      for (const label of ["Full day", "A", "B", "C", "Present", "Off"]) {
        expect(heights.some(([text]) => text?.trim().startsWith(label)), label).toBe(true);
      }
      expect(heights.filter(([, h]) => h < 44)).toEqual([]);
    });
  }

  test("names wrap instead of being cut off", async ({ page }) => {
    await mockDay(page, { fail: false });
    await page.goto("/admin/attendance");
    const name = page.getByTestId("attendance-row-1").getByText("Balaraju Mallikarjun Venkata");
    await expect(name).toBeVisible();
    const cut = await name.evaluate((el) => el.scrollWidth > el.clientWidth || getComputedStyle(el).textOverflow === "ellipsis");
    expect(cut).toBe(false);
  });

  test("search opens under the bar as the full row with a ×, like every list, and the × clears it", async ({ page }) => {
    await mockDay(page, { fail: false });
    await page.goto("/admin/attendance");
    await page.getByTestId("attendance-row-7").waitFor();
    await page.getByTestId("attendance-search-phone").click();
    const field = page.getByTestId("attendance-search-input");
    await expect(field).toBeFocused();
    await expect(page.getByRole("button", { name: "Cancel" })).toHaveCount(0);
    const row = page.locator('[data-ui="phone-search"][data-open="true"]');
    const box = (await row.locator('[data-ui="input"]').boundingBox())!;
    const close = (await row.getByRole("button", { name: "Close search" }).boundingBox())!;
    expect(box.x).toBeLessThan(20);
    expect(close.x + close.width).toBeGreaterThan(340);

    await field.fill("Ravi");
    await expect(page.getByTestId("attendance-row-7")).toHaveCount(0);
    await row.getByRole("button", { name: "Close search" }).click();
    await expect(page.getByTestId("attendance-row-7")).toBeVisible();
    await expect(row).toHaveCount(0);
  });
});
