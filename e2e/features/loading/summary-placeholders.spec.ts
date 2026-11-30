import { expect, test, type Page, type Route } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

/**
 * While a screen's figures are being fetched, its summary stays on screen with
 * placeholders where the values go.
 */

const SCREENS = [
  ["desktop", { width: 1280, height: 800 }],
  ["phone", { width: 390, height: 844 }],
] as const;

const placeholders = '[data-ui="skeleton"]';

/** Holds every request matching `pattern` until the test answers it. Registered last, so it wins. */
async function hold(page: Page, pattern: RegExp) {
  const held: Route[] = [];
  await page.route(pattern, (route) => {
    held.push(route);
  });
  return held;
}

const answer = (route: Route, data: unknown) =>
  route.fulfill({ contentType: "application/json", body: JSON.stringify(successfulJson(data)) });

const attendanceDay = (date: string) => ({
  date,
  today: "2026-07-10",
  editable: true,
  drivers: [
    {
      driver_id: 1,
      name: "Ravi",
      place: null,
      is_active: true,
      shift_count: 3,
      pay_type: "MONTHLY",
      previous: null,
      shifts: ["A"],
      status: null,
    },
  ],
});

for (const [screen, viewport] of SCREENS) {
  test.describe(screen, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize(viewport);
      await installSmokeMocks(page);
    });

    test("attendance: first load, then another day", async ({ page }) => {
      const held = await hold(page, /\/api\/driver-attendance(\?|$)/);
      await page.goto("/admin/attendance");
      const rollCall = page.getByTestId("attendance-roll-call");
      await expect(rollCall).toHaveAttribute("aria-busy", "true");
      await expect(page.getByTestId("rows-skeleton")).toBeVisible();

      await expect.poll(() => held.length).toBe(1);
      await answer(held[0], attendanceDay("2026-07-10"));
      await expect(rollCall).toHaveAttribute("aria-busy", "false");
      await expect(rollCall.locator(placeholders)).toHaveCount(0);

      await page.getByRole("button", { name: "Previous day" }).click();
      await expect(rollCall).toHaveAttribute("aria-busy", "true");
      await expect(rollCall.locator(placeholders).first()).toBeVisible();

      await expect.poll(() => held.length).toBe(2);
      await answer(held[1], attendanceDay("2026-07-09"));
      await expect(rollCall.locator(placeholders)).toHaveCount(0);
    });

    test("salaries: first load", async ({ page }) => {
      const held = await hold(page, /\/api\/driver-salaries(\?|$)/);
      await page.goto("/admin/salaries");
      const summary = page.getByTestId("salaries-summary");
      await expect(summary.locator(placeholders)).toHaveCount(4);
      await expect(summary.getByText(screen === "desktop" ? "Net Payable" : "Net payable")).toBeVisible();

      await expect.poll(() => held.length).toBe(1);
      await answer(held[0], {
        month: "2026-07",
        today: "2026-07-10",
        days_in_month: 31,
        is_provisional: true,
        drivers: [],
        totals: {
          monthly_salary: 60000,
          attendance_cut: 1935,
          advances: 5000,
          deductions: 0,
          net_pay: 53065,
          drivers_without_salary: 0,
        },
      });
      await expect(summary.getByText("₹53,065")).toBeVisible();
      await expect(summary.locator(placeholders)).toHaveCount(0);
    });

    for (const [name, path, api, testId, cards] of [
      ["loans", "/admin/loans", /\/api\/loans\?/, "loans-summary", 5],
      ["clients", "/admin/clients", /\/api\/clients\?/, "clients-summary", 4],
    ] as const) {
      test(`${name}: summary cards while loading`, async ({ page }) => {
        await hold(page, api);
        await page.goto(path);
        await expect(page.getByTestId(testId).locator(placeholders)).toHaveCount(cards);
      });
    }

    for (const [name, path, api, title, cards] of [
      ["loan", "/admin/loans/7", /\/api\/loans\/7$/, "Total Paid", 3],
      ["funding", "/admin/fundings/7", /\/api\/fundings\/7$/, "Interest Accrued", 4],
      ["client", "/admin/clients/7", /\/api\/clients\/7$/, "Total Billed", 3],
    ] as const) {
      test(`${name} detail: card titles while loading`, async ({ page }) => {
        await hold(page, api);
        await page.goto(path);
        await expect(page.getByText(title)).toBeVisible();
        await expect(page.locator('[data-ui="stat-card"][aria-busy="true"]')).toHaveCount(cards);
      });
    }
  });
}
