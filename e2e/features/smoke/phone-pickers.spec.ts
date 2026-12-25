import { expect, test, type Page } from "@playwright/test";
import { successfulJson } from "../../fixtures/mockEnvelope";
import { HOME_SUMMARY, installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { installClientsMocks, CLIENT_ID, CLIENT_NAME } from "../../fixtures/clients.fixtures";
import { installFundingsMocks, FUNDING_ID } from "../../fixtures/fundings.fixtures";
import { CLASH, installTripsMocks } from "../../fixtures/trips.fixtures";
import { openDriver, openSalaryPage } from "../../pages/salariesPage";
import { apiFetch } from "../../support/apiFetch";
import { pickDays } from "../../support/pickDate";

/**
 * The phone's pickers and small forms: a driver for one trip, one calendar for
 * its days, paying a salary, the private loan forms, the client's "⋯", and the
 * short message after each save. Fully mocked.
 */
test.use({ viewport: { width: 390, height: 844 }, locale: "en-GB" });

const person = (id: number, name: string, is_active = true) => ({ id, name, phone: "9876543210", place: "Medchal", dl_number: null, photo_url: null, is_active, created_at: "", updated_at: "" });

async function installDrivers(page: Page, busy: "ok" | "fail" = "ok") {
  const puts: unknown[] = [];
  const asked: string[] = [];
  const state = { failing: busy === "fail" };
  await page.route(/\/api\/drivers(\?|$)/, (r) => r.fulfill({ json: successfulJson({ data: [person(1, "Ravi Kumar"), person(2, "Imran Pasha"), person(3, "Old Driver", false)], total: 3 }) }));
  await page.route("**/api/trip-bookings/busy-drivers?*", (r) => {
    asked.push(new URL(r.request().url()).search);
    return state.failing
      ? r.fulfill({ status: 500, json: { success: false, error: "x" } })
      : r.fulfill({ json: successfulJson({ busy: [{ driver_id: 2, trip: { id: 8, from_location: "Kukatpally", to_location: "Shamshabad", start_date: "2026-12-18", end_date: null } }] }) });
  });
  await page.route(/\/api\/trip-bookings$/, (r) => {
    if (r.request().method() !== "PUT") return r.fallback();
    puts.push(r.request().postDataJSON());
    return r.fulfill({ json: successfulJson({ booking: { id: 2 } }) });
  });
  return { puts, asked, state };
}

test("Home: Assign opens the drivers, marks the busy one, and saves only the driver", async ({ page }) => {
  await installSmokeMocks(page);
  const { puts, asked } = await installDrivers(page);
  await page.goto("/admin");
  await page.getByTestId("home-assign-driver").click();

  const sheet = page.getByRole("dialog", { name: "Choose a driver" });
  await expect(sheet).toContainText("Fri 18 Dec · Warangal → Hyderabad");
  await expect(sheet.getByRole("radio")).toHaveCount(2);
  await expect(sheet.getByTestId("assign-driver-2")).toContainText("On a trip Fri 18 Dec: Kukatpally → Shamshabad");
  await expect(sheet.getByText("Old Driver")).toHaveCount(0);
  expect(new Set(asked)).toEqual(new Set(["?start_date=2026-12-18&except_id=2"]));

  const save = sheet.getByTestId("assign-driver-save");
  await expect(save).toBeDisabled();
  await sheet.getByTestId("assign-driver-1").click();
  await expect(sheet.getByRole("radio", { name: /Ravi Kumar/ })).toBeChecked();
  // Two taps in the same instant still save once.
  await save.evaluate((b: HTMLElement) => { b.click(); b.click(); });
  await expect(sheet).toBeHidden();
  expect(puts).toEqual([{ id: 2, driver_id: 1 }]);
  const toast = page.getByText("Driver assigned");
  await expect(toast).toBeVisible();
  // Above the bottom bar, not behind it.
  const bar = (await page.getByTestId("bottom-nav-menu").boundingBox())!;
  const said = (await toast.boundingBox())!;
  expect(said.y + said.height).toBeLessThanOrEqual(bar.y);
});

test("Home: a driver already on a trip is asked about before saving", async ({ page }) => {
  await installSmokeMocks(page);
  await installDrivers(page);
  const sent: Record<string, unknown>[] = [];
  const clash = { ...CLASH, id: 8, busy: "driver", drivers: { name: "Imran Pasha" } };
  await page.route(/\/api\/trip-bookings$/, (r) => {
    if (r.request().method() !== "PUT") return r.fallback();
    sent.push(r.request().postDataJSON());
    return r.request().postDataJSON().allow_double_booking
      ? r.fulfill({ json: successfulJson({ booking: { id: 2 } }) })
      : r.fulfill({ status: 409, json: { success: false, error: "x", code: "DRIVER_ALREADY_BOOKED", clashes: [clash] } });
  });
  await page.goto("/admin");
  await page.getByTestId("home-assign-driver").click();
  const sheet = page.getByRole("dialog", { name: "Choose a driver" });
  await sheet.getByTestId("assign-driver-2").click();
  await sheet.getByTestId("assign-driver-save").click();

  const ask = page.getByRole("dialog", { name: "Imran Pasha is on another trip" });
  await ask.getByRole("button", { name: "Close" }).click();
  await expect(ask).toBeHidden();
  await expect(sheet.getByRole("radio", { name: /Imran Pasha/ })).toBeChecked();

  await sheet.getByTestId("assign-driver-save").click();
  await ask.getByRole("button", { name: "Choose another" }).click();
  await expect(ask).toBeHidden();
  await expect(sheet.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(sheet.getByTestId("assign-driver-save")).toBeDisabled();

  await sheet.getByTestId("assign-driver-2").click();
  await sheet.getByTestId("assign-driver-save").click();
  await ask.getByRole("button", { name: "Book anyway" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText("Driver assigned")).toBeVisible();
  expect(sent.at(-1)).toEqual({ id: 2, driver_id: 2, allow_double_booking: true, seen_clashes: [{ id: 8, busy: "driver" }] });
});

test("the driver list says when it can't tell who is busy, and tries again", async ({ page }) => {
  await installSmokeMocks(page);
  const { state } = await installDrivers(page, "fail");
  await page.goto("/admin");
  await page.getByTestId("home-assign-driver").click();
  const sheet = page.getByRole("dialog", { name: "Choose a driver" });
  await expect(sheet.getByText(/Couldn’t check who is on another trip/)).toBeVisible();
  state.failing = false;
  await sheet.getByRole("button", { name: "Try again" }).click();
  await expect(sheet.getByTestId("assign-driver-2")).toContainText("On a trip");
});

test("staff see the trip without a driver but no Assign button", async ({ page }) => {
  await installSmokeMocks(page);
  await page.route("**/api/auth/session", (r) => r.fulfill({ json: successfulJson({ id: "m", email: "m@example.test", role: "staff", displayName: "Mock Staff" }) }));
  await page.route("**/api/home/summary", (r) => r.fulfill({ json: successfulJson({ ...HOME_SUMMARY, money: null }) }));
  await page.goto("/admin");
  await expect(page.getByRole("link", { name: /A trip needs a driver/ })).toBeVisible();
  await expect(page.getByTestId("home-assign-driver")).toHaveCount(0);
});

test("a trip's days are two taps in one calendar, and one day is one tap", async ({ page }) => {
  const { payloads } = await installTripsMocks(page);
  await page.goto("/admin/trip-bookings?new=booking");
  const form = page.getByRole("dialog").first();
  await form.locator("#booking-customer-name").fill("Kakatiya Textiles");
  await form.locator("#booking-from-location").fill("Warangal");
  await form.locator("#booking-to-location").fill("Hyderabad");
  const field = form.locator("#booking-dates");
  await pickDays(page, field, "2030-01-12", "2030-01-14");
  await expect(field).toContainText("Sat 12 – Mon 14 Jan 2030");
  await expect(form.getByText("3 days")).toBeVisible();
  await form.locator("#booking-vehicle-type").click();
  await page.getByRole("option", { name: "Truck", exact: true }).click();
  await page.getByRole("button", { name: "Book trip" }).click();
  await expect(page.getByText("Trip booked")).toBeVisible();
  const [sent] = payloads.filter((p) => p.url === "/api/trip-bookings" && p.method === "POST").map((p) => p.body as Record<string, unknown>);
  expect([sent.start_date, sent.end_date]).toEqual(["2030-01-12", "2030-01-14"]);
});

test("paying a salary says where the difference goes, before saving", async ({ page }) => {
  const mocks = await openSalaryPage(page);
  await openDriver(page);
  await page.getByRole("dialog").getByRole("button", { name: /^Mark June paid/ }).click();
  const pay = page.getByRole("dialog", { name: "Pay Ravi Kumar" });
  await expect(pay).toContainText("Net pay for June");
  const amount = pay.getByLabel(/Amount you are paying/);
  await expect(amount).toHaveValue(/^28,?000$/);
  await expect(pay.getByTestId("settle-gap")).toHaveCount(0);
  await amount.fill("27500");
  await expect(pay.getByTestId("settle-gap")).toHaveText("₹500 less than the net pay. It is added to their July pay.");
  await amount.fill("28500");
  await expect(pay.getByTestId("settle-gap")).toHaveText("₹500 more than the net pay. It is taken off their July pay.");
  await pay.getByTestId("settle-save").click();
  await expect(pay).toBeHidden();
  await expect(page.getByText("June paid", { exact: true })).toBeVisible();
  expect(mocks.payloads.filter((p) => p.url.endsWith("/settle")).map((p) => p.body)).toEqual([{ period_month: "2026-06", amount_paid: 28500, note: null }]);
});

test("Per trip changes the label, explains days off, and does not keep the monthly figure", async ({ page }) => {
  await openSalaryPage(page);
  await openDriver(page);
  const sheet = page.getByRole("dialog");
  await sheet.getByRole("button", { name: "Change", exact: true }).click();
  await expect(sheet.getByRole("textbox", { name: "Monthly salary" })).toHaveValue(/^30,?000$/);
  await sheet.getByRole("radio", { name: "Per trip" }).click();
  await expect(sheet.getByLabel("Rate for each trip")).toHaveValue("");
  await expect(sheet.getByText("Paid for each trip driven. Days off do not cut pay.")).toBeVisible();
  await sheet.getByRole("radio", { name: "Monthly salary" }).click();
  await expect(sheet.getByRole("textbox", { name: "Monthly salary" })).toHaveValue(/^30,?000$/);
});

for (const [testId, title, amount, save, toast] of [
  ["funding-pay-interest", "Pay interest", "Amount paid", "Save interest", "Interest saved"],
  ["funding-repay", "Repay principal", "Amount repaid", "Save repayment", "Repayment saved"],
  ["funding-borrow-more", "Borrow more", "Amount borrowed", "Save borrowing", "Borrowing saved"],
]) {
  test(`${title} opens its own form`, async ({ page }) => {
    await installFundingsMocks(page, { seedFunding: true });
    await page.goto(`/admin/fundings/${FUNDING_ID}`);
    await page.getByTestId(testId).or(page.getByRole("button", { name: title, exact: true })).first().click();
    const form = page.getByRole("dialog", { name: title });
    await form.getByLabel(new RegExp(amount)).fill("1000");
    await form.getByRole("button", { name: save }).click();
    await expect(form).toBeHidden();
    await expect(page.getByText(toast)).toBeVisible();
  });
}

test("a client's ⋯: delete says why it can't, and works when nothing is attached", async ({ page }) => {
  await installClientsMocks(page);
  await page.goto(`/admin/clients/${CLIENT_ID}`);
  await apiFetch(page, `/api/clients/${CLIENT_ID}/contacts`, { method: "POST", data: { name: "Ramana", phone: "9876543210" } });
  await page.reload();
  await page.getByTestId("client-more").click();
  const menu = page.getByRole("dialog", { name: CLIENT_NAME });
  await expect(menu.getByRole("menuitem", { name: /Edit details/ })).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: /Mark not active/ })).toBeVisible();
  const remove = menu.getByRole("menuitem", { name: /Delete client/ });
  await expect(remove).toBeDisabled();
  await expect(remove).toContainText("Not possible until you remove the 1 contact");
});

test("a client with nothing attached is deleted after one question", async ({ page }) => {
  await installClientsMocks(page);
  await page.goto(`/admin/clients/${CLIENT_ID}`);
  await page.getByTestId("client-more").click();
  await page.getByRole("menuitem", { name: /Delete client/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete client" }).click();
  await expect(page).toHaveURL(/\/admin\/clients$/);
  await expect(page.getByText("Client deleted")).toBeVisible();
});
