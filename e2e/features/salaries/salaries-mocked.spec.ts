import { expect, test } from "@playwright/test";
import { pickMonth } from "../../support/pickDate";
import {
  DRIVER_ID,
  INITIAL_MONTH,
  installSalaryMocks,
  UNSALARIED_DRIVER_ID,
} from "../../fixtures/salaries.fixtures";
import {
  assertApiCallsAreMocked,
  openDriver,
  openSalaryPage,
  visibleDriverName,
} from "../../pages/salariesPage";

test.describe("Salaries page with fully mocked API responses", () => {
  test("renders totals and rows; filters by driver/place; clears search", async ({ page }) => {
    const mocks = await openSalaryPage(page);
    await expect(page.getByTestId("salaries-summary")).toContainText("₹53,000");
    await expect(page.getByText(/days cut − ₹4,000/)).toBeVisible();
    await expect(page.getByText(/1 driver is not in the total yet: Meena has no salary set/)).toBeVisible();
    await expect(visibleDriverName(page, "Meena Iyer")).toBeVisible();

    const search = page.getByTestId("salaries-search-input");
    await search.fill("coimbatore");
    await expect(visibleDriverName(page, "Meena Iyer")).toBeVisible();
    await expect(visibleDriverName(page, "Ravi Kumar")).toHaveCount(0);
    await page.getByRole("button", { name: "Clear search" }).click();
    await expect(visibleDriverName(page, "Ravi Kumar")).toBeVisible();

    await search.fill("no matching driver");
    await expect(page.getByText("No driver matches “no matching driver”")).toBeVisible();
    assertApiCallsAreMocked(mocks);
  });

  test("changes month using previous/next controls and the month picker", async ({ page }) => {
    const mocks = await openSalaryPage(page);
    await expect(page.getByTestId("salaries-month-input")).toContainText("Jun 2026");

    await page.getByRole("button", { name: "Previous month" }).click();
    await expect(page.getByTestId("salaries-month-input")).toContainText("May 2026");
    await page.getByRole("button", { name: "Next month" }).click();
    await expect(page.getByTestId("salaries-month-input")).toContainText("Jun 2026");

    // Only months up to the current one can be chosen, so go back rather than forward.
    await pickMonth(page, page.getByTestId("salaries-month-input"), "2026-03");
    await expect(page.getByTestId("salaries-month-input")).toContainText("Mar 2026");

    expect(mocks.payloads.map(({ url }) => url)).toContain(
      "/api/driver-salaries?month=2026-05",
    );
    expect(mocks.payloads.map(({ url }) => url)).toContain(
      "/api/driver-salaries?month=2026-03",
    );
    assertApiCallsAreMocked(mocks);
  });

  test("picks a month from the phone header", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const mocks = await openSalaryPage(page);

    await pickMonth(page, page.getByTestId("salaries-month-input"), "2026-03");

    await expect(page.getByTestId("salaries-month-input")).toContainText("March 2026");
    expect(mocks.payloads.map(({ url }) => url)).toContain("/api/driver-salaries?month=2026-03");
    assertApiCallsAreMocked(mocks);
  });

  test("sets salaries for several drivers at once", async ({ page }) => {
    await openSalaryPage(page);
    const posted: { url: string; body: unknown }[] = [];
    await page.route("**/api/driver-salaries/*/rates", (route) => {
      posted.push({ url: route.request().url(), body: route.request().postDataJSON() });
      return route.fulfill({ contentType: "application/json", body: '{"success":true,"data":{}}' });
    });

    await page.getByRole("button", { name: "Set salaries" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("button", { name: "Nothing changed" })).toBeDisabled();
    await dialog.getByLabel("Same salary for everyone").fill("15000");
    // A driver's own figure wins, so this one keeps what they have.
    await dialog.getByLabel("Salary of Ravi Kumar").fill("30000");
    await dialog.getByRole("button", { name: "Save 1 salary" }).click();

    await expect(dialog).toBeHidden();
    expect(posted).toHaveLength(1);
    expect(posted[0].body).toMatchObject({ monthly_salary: 15000 });
  });

  test("shows the empty sheet state", async ({ page }) => {
    await installSalaryMocks(page, { emptySheet: true });
    await page.goto("/admin/salaries");
    await expect(page.getByText("No drivers yet")).toBeVisible();
    await expect(page.getByTestId("salaries-export-btn")).toBeDisabled();
  });

  test("renders the mobile salary list and supports mobile search and month navigation", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const mocks = await openSalaryPage(page);
    await expect(page.getByTestId(`salary-row-${DRIVER_ID}`)).toBeVisible();
    await expect(page.getByText("Net pay for June", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Previous month" }).click();
    await expect(page.getByText("May 2026", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Next month" }).click();
    await expect(page.getByText("June 2026", { exact: true })).toBeVisible();

    // On a phone the search is folded behind the magnifier in the top bar.
    await expect(page.getByTestId("salaries-search-input")).toBeHidden();
    await page.getByTestId("admin-mobile-topbar").getByRole("button", { name: "Search drivers" }).click();
    await expect(page.getByTestId("salaries-search-input")).toBeFocused();
    await page.getByTestId("salaries-search-input").fill("coimbatore");
    await expect(visibleDriverName(page, "Meena Iyer")).toBeVisible();
    await expect(visibleDriverName(page, "Ravi Kumar")).toHaveCount(0);
    assertApiCallsAreMocked(mocks);
  });

  test("opens a driver beside the sheet with how the pay is worked out", async ({ page }) => {
    const mocks = await openSalaryPage(page);
    await openDriver(page);
    const panel = page.getByRole("dialog");
    await expect(panel.getByText("Net pay", { exact: true })).toBeVisible();
    await expect(panel.getByText("₹28,000")).toBeVisible();
    await expect(panel.getByText("2 absent, of 30 days")).toBeVisible();
    await expect(panel.getByText("₹30,000 from January 2026")).toBeVisible();
    assertApiCallsAreMocked(mocks);
  });

  test("sets the first salary from the driver's line and refreshes the page", async ({ page }) => {
    const mocks = await openSalaryPage(page);
    await page.getByTestId(`salary-set-${UNSALARIED_DRIVER_ID}`).click();
    const dialog = page.getByRole("dialog", { name: "Set pay for Meena Iyer" });
    await dialog.getByTestId("salary-set-save").click();
    await expect(dialog.getByText("Enter the monthly salary")).toBeVisible();
    await dialog.getByLabel("Salary for a month").fill("25000");
    await dialog.getByTestId("salary-set-save").click();
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId(`salary-pay-${UNSALARIED_DRIVER_ID}`)).toBeVisible();
    const write = mocks.payloads.find(({ url, method }) => url === `/api/driver-salaries/${UNSALARIED_DRIVER_ID}/rates` && method === "POST");
    expect(write?.body).toMatchObject({ monthly_salary: 25000, effective_month: INITIAL_MONTH });
    assertApiCallsAreMocked(mocks);
  });

  test("changes the salary from a month and keeps the history", async ({ page }) => {
    const mocks = await openSalaryPage(page);
    await openDriver(page);
    await page.getByRole("button", { name: "Change" }).click();
    const form = page.getByRole("dialog", { name: "Set pay for Ravi Kumar" });
    await form.getByLabel("Salary for a month").fill("32000");
    await pickMonth(page, form.getByLabel("From month"), "2026-05");
    await form.getByTestId("salary-set-save").click();

    await expect(page.getByText("₹32,000 from May 2026")).toBeVisible();
    await page.getByText("All pay changes (2)").click();
    await expect(page.getByText("₹30,000 a month")).toBeVisible();
    const write = mocks.payloads.find(({ url, method }) => url === `/api/driver-salaries/${DRIVER_ID}/rates` && method === "POST");
    expect(write?.body).toMatchObject({ monthly_salary: 32000, effective_month: "2026-05" });
    assertApiCallsAreMocked(mocks);
  });

  test("an advance whose answer was lost is sent again with the same number, and the screen says it was saved already", async ({ page }) => {
    await openSalaryPage(page);
    const numbers: (string | undefined)[] = [];
    await page.route("**/api/driver-salaries/*/entries", async (route) => {
      numbers.push(route.request().headers()["x-save-id"]);
      if (numbers.length === 1) return route.abort("connectionreset");
      await route.fulfill({ json: { success: true, data: { entry: { id: 1 }, already_saved: true } } });
    });

    await openDriver(page);
    const panel = page.getByTestId("salary-panel");
    await panel.getByRole("button", { name: "Give advance" }).click();
    const advance = page.getByRole("dialog", { name: "Give an advance" });
    await advance.getByLabel("Amount").fill("500");
    await advance.getByTestId("salary-entry-save").click();
    await expect(advance.getByText(/this may already be saved/)).toBeVisible();

    await advance.getByTestId("salary-entry-save").click();
    await expect(page.getByText("It was already saved")).toBeVisible();
    expect(numbers[0]).toMatch(/^[0-9a-f-]{36}$/);
    expect(numbers).toEqual([numbers[0], numbers[0]]);
  });

  test("records an advance and a deduction, then undoes one", async ({ page }) => {
    const mocks = await openSalaryPage(page);
    await openDriver(page);
    const panel = page.getByTestId("salary-panel");

    await panel.getByRole("button", { name: "Give advance" }).click();
    const advance = page.getByRole("dialog", { name: "Give an advance" });
    await advance.getByTestId("salary-entry-save").click();
    await expect(advance.getByText("Enter an amount greater than zero")).toBeVisible();
    await advance.getByLabel("Amount").fill("1500");
    await expect(advance.getByTestId("salary-entry-after")).toContainText("₹26,500");
    await advance.getByLabel("Note").fill("Mock family advance");
    await advance.getByTestId("salary-entry-save").click();
    await expect(panel.getByText(/Mock family advance/)).toBeVisible();

    await panel.getByRole("button", { name: "Add a deduction" }).click();
    const deduction = page.getByRole("dialog", { name: "Add a deduction" });
    await deduction.getByLabel("Amount").fill("500");
    await deduction.getByLabel("Reason").fill("Mock repair deduction");
    await deduction.getByTestId("salary-entry-save").click();
    await expect(panel.getByText(/Mock repair deduction/)).toBeVisible();

    await panel.getByRole("button", { name: "Undo advance of ₹1,500" }).click();
    await page.getByRole("dialog", { name: "Undo this advance?" }).getByRole("button", { name: "Undo advance" }).click();
    await expect(panel.getByText("Undone")).toBeVisible();
    await expect(panel.getByText("Correction")).toBeVisible();

    expect(mocks.payloads.filter(({ method, url }) => method === "POST" && /\/entries$/.test(url))).toHaveLength(2);
    expect(mocks.payloads.some(({ method, url }) => method === "POST" && /\/entries\/\d+\/reverse$/.test(url))).toBe(true);
    assertApiCallsAreMocked(mocks);
  });

  test("pays short from the driver's line, locks the month, and undoes it", async ({ page }) => {
    const mocks = await openSalaryPage(page);
    await page.getByTestId(`salary-pay-${DRIVER_ID}`).click();
    const pay = page.getByRole("dialog", { name: "Pay Ravi Kumar" });
    await pay.getByLabel("Amount paid").fill("");
    await pay.getByTestId("salary-pay-save").click();
    await expect(pay.getByText("Enter the amount actually paid")).toBeVisible();
    expect(mocks.payloads.some(({ url }) => url === `/api/driver-salaries/${DRIVER_ID}/settle`)).toBe(false);

    await pay.getByLabel("Amount paid").fill("29000");
    await expect(pay.getByTestId("settle-gap")).toContainText("₹1,000 more than the net pay");
    await pay.getByLabel("Amount paid").fill("27000");
    await expect(pay.getByTestId("settle-gap")).toContainText("₹1,000 less than the net pay");
    await pay.getByLabel("Note").fill("Mock short payment");
    await pay.getByTestId("salary-pay-save").click();
    await expect(pay).toBeHidden();
    await expect(page.getByTestId(`salary-pay-${DRIVER_ID}`)).toHaveCount(0);

    await openDriver(page);
    await expect(page.getByText(/₹1,000 less than was owed/)).toBeVisible();
    await expect(page.getByText("Mock short payment")).toBeVisible();
    await expect(page.getByRole("button", { name: "Give advance" })).toHaveCount(0);
    await page.getByTestId("salary-undo-payment").click();
    await page.getByRole("dialog", { name: "Undo this payment?" }).getByRole("button", { name: "Undo payment" }).click();
    await expect(page.getByTestId("salary-pay")).toBeVisible();

    const settle = mocks.payloads.find(({ url, method }) => url === `/api/driver-salaries/${DRIVER_ID}/settle` && method === "POST");
    expect(settle?.body).toMatchObject({ period_month: INITIAL_MONTH, amount_paid: 27000, note: "Mock short payment" });
    expect(mocks.payloads.some(({ method, url }) => method === "DELETE" && /^\/api\/driver-salaries\/101\/settle\/\d+$/.test(url))).toBe(true);
    assertApiCallsAreMocked(mocks);
  });

  test("a link from Drivers opens that driver's salary", async ({ page }) => {
    await installSalaryMocks(page);
    await page.goto(`/admin/salaries?driver=${DRIVER_ID}`);
    await expect(page.getByRole("dialog").getByRole("heading", { name: "Ravi Kumar" })).toBeVisible();
  });

  test("exports the selected month as a mocked CSV download", async ({ page }) => {
    const mocks = await openSalaryPage(page);
    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("salaries-export-btn").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(`driver_salaries_${INITIAL_MONTH}.csv`);
    expect(mocks.payloads.some(({ method, url }) =>
      method === "GET" && url === `/api/driver-salaries/export?month=${INITIAL_MONTH}`,
    )).toBe(true);
    assertApiCallsAreMocked(mocks);
  });

  test("shows and retries a salary-sheet load error", async ({ page }) => {
    const mocks = await installSalaryMocks(page, { failListOnce: true });
    await page.goto("/admin/salaries");
    await expect(page.getByText("Salaries did not load")).toBeVisible();
    await expect(page.getByText("Mock salary sheet error")).toBeVisible();
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("heading", { name: "Salaries", exact: true })).toBeVisible();
    assertApiCallsAreMocked(mocks);
  });

  test("shows and retries a driver-detail load error", async ({ page }) => {
    const server = { failDetail: true };
    const mocks = await openSalaryPage(page, server);
    await visibleDriverName(page, "Ravi Kumar").click();
    await expect(page.getByText("Mock driver detail error")).toBeVisible();
    server.failDetail = false;
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("heading", { name: "Ravi Kumar" })).toBeVisible();
    assertApiCallsAreMocked(mocks);
  });

  test("surfaces mutation and export failures without reporting success", async ({ page }) => {
    const mocks = await openSalaryPage(page, {
      failNextMutation: "/entries",
      failExport: true,
    });
    await openDriver(page);
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Give advance" })
      .click();
    const advance = page.getByRole("dialog", { name: "Give an advance" });
    await advance.getByLabel("Amount").fill("400");
    await advance.getByTestId("salary-entry-save").click();
    await expect(page.getByRole("alert").getByText("Mock save rejected")).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();
    await page.getByRole("button", { name: "Close", exact: true }).click();

    await page.getByTestId("salaries-export-btn").click();
    await expect(page.getByText("Couldn't download the export. Try again.")).toBeVisible();
    assertApiCallsAreMocked(mocks);
  });
});
