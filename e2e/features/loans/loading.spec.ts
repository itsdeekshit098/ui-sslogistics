import { test, expect, type Page, type Route } from "@playwright/test";
import { installLoansMocks } from "../../fixtures/loans.fixtures";

/** Mocked. What the screen says while data is on its way, and when it doesn't arrive. */

test.beforeEach(async ({ page }) => {
  await installLoansMocks(page);
});

const ok = (route: Route, data: unknown) => route.fulfill({ json: { success: true, data } });

const day = (date: string, total: number) => ({
  date,
  total,
  is_overdue: false,
  installments: [
    { id: total, installment_no: 1, status: "PENDING", amount_remaining: total, loan: null },
  ],
});

const isWholeMonth = (query: URLSearchParams) => {
  const [from, to] = [query.get("from") ?? "", query.get("to") ?? ""];
  return from.endsWith("-01") && from.slice(0, 7) === to.slice(0, 7);
};

/** Holds each calendar request until the test answers it, keyed by its `from` date. */
async function holdCalendar(page: Page) {
  const held = new Map<string, Route>();
  await page.route("**/api/loans/calendar?**", (route) => {
    const query = new URL(route.request().url()).searchParams;
    // The month on screen asks from the 1st to the last day; a desktop also asks for the weeks ahead.
    if (!isWholeMonth(query)) return ok(route, { days: [], total_due: 0 });
    held.set(query.get("from") ?? "", route);
  });
  return held;
}

test("the EMI calendar shows a skeleton and no total until the answer arrives", async ({ page }) => {
  const held = await holdCalendar(page);
  await page.goto("/admin/loans");
  await page.getByRole("tab", { name: /^Calendar/ }).click();

  await expect(page.getByTestId("loans-calendar-loading")).toBeVisible();
  await expect(page.getByText(/^Nothing is left to pay in/)).toHaveCount(0);

  await expect.poll(() => held.size).toBe(1);
  const [route] = held.values();
  await ok(route, { days: [], total_due: 0 });

  await expect(page.getByText(/^Nothing is left to pay in/)).toBeVisible();
  await expect(page.getByTestId("loans-calendar-loading")).toHaveCount(0);
});

test("a slow answer for the month left behind never replaces the month on screen", async ({ page }) => {
  const held = await holdCalendar(page);
  await page.goto("/admin/loans");
  await page.getByRole("tab", { name: /^Calendar/ }).click();
  await expect.poll(() => held.size).toBe(1);
  const [firstMonth] = held.keys();

  await page.getByRole("button", { name: "Next month" }).click();
  await expect.poll(() => held.size).toBe(2);
  const secondMonth = [...held.keys()][1];

  await ok(held.get(secondMonth)!, { days: [day(secondMonth, 222)], total_due: 222 });
  await expect(page.getByText("₹222").first()).toBeVisible();

  // The first month answers late; the browser has already dropped that request.
  await ok(held.get(firstMonth)!, { days: [day(firstMonth, 111)], total_due: 111 }).catch(() => {});
  await expect(page.getByText("₹222").first()).toBeVisible();
  await expect(page.getByText("₹111")).toHaveCount(0);
});

test("a failed calendar says so and can be retried, without covering the other tabs", async ({ page }) => {
  let fail = true;
  await page.route("**/api/loans/calendar?**", (route) =>
    fail
      ? route.fulfill({ status: 500, json: { success: false, error: "Calendar is unavailable" } })
      : ok(route, { days: [], total_due: 0 }),
  );
  await page.goto("/admin/loans");
  await page.getByRole("tab", { name: /^Calendar/ }).click();
  await expect(page.getByText("Calendar is unavailable")).toBeVisible();
  await expect(page.getByText(/^Nothing is left to pay in/)).toHaveCount(0);

  await page.getByRole("tab", { name: /^Bank loans/ }).click();
  await expect(page.getByText("Calendar is unavailable")).toHaveCount(0);

  fail = false;
  await page.getByRole("tab", { name: /^Calendar/ }).click();
  await expect(page.getByText(/^Nothing is left to pay in/)).toBeVisible();
});

test("on a phone the calendar is a month grid; tapping a date narrows the list to it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.setFixedTime(new Date("2026-12-04T06:30:00Z"));
  const held = await holdCalendar(page);
  await page.goto("/admin/loans");
  await page.getByRole("radio", { name: "Calendar" }).click();
  await expect(page.getByTestId("loans-calendar-loading")).toBeVisible();

  await expect.poll(() => held.size).toBe(1);
  const [route] = held.values();
  await ok(route, { days: [day("2026-12-10", 12000), day("2026-12-15", 13500)], total_due: 25500 });

  const list = page.getByTestId("loans-calendar-list");
  await expect(list.getByText("₹25,500")).toBeVisible();
  await expect(list.getByText("₹12,000")).toBeVisible();
  await expect(list.getByText("₹13,500")).toBeVisible();

  await page.getByRole("button", { name: "15 Dec, 1 EMI" }).click();
  await expect(list.getByText("Due on 15 Dec")).toBeVisible();
  await expect(list.getByText("₹12,000")).toHaveCount(0);
  await list.getByRole("button", { name: "Show all" }).click();
  await expect(list.getByText("₹12,000")).toBeVisible();
});
