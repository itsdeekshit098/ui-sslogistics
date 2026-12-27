import { expect, test, type Page } from "@playwright/test";
import { HOME_SUMMARY, installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

/**
 * What the driver role is offered. The server refuses a driver everything
 * these screens leave out (test/app/api/driverAccess.test.ts); here we check
 * the screens don't offer it in the first place. Fully mocked.
 */
const everyone = [
  { driver_id: 1, name: "Narsimha Rao", shifts: ["A", "B", "C"], status: null },
  { driver_id: 2, name: "Ravi Teja", shifts: [], status: null },
].map((d) => ({ is_active: true, pay_type: "MONTHLY", shift_count: 3, place: null, previous: null, ...d }));

const monthDriver = {
  driver_id: 1, name: "Narsimha Rao", place: null, is_active: true, pay_type: "MONTHLY", shift_count: 3,
  days: { "2026-12-01": { shifts: ["A", "B", "C"], status: null }, "2026-12-05": { shifts: ["A", "B"], status: null } },
  totals: { shift_a: 2, shift_b: 2, shift_c: 1, days_present: 2, full_days: 1, absent: 0, leave: 3, holiday: 0 },
};

/** `linked: false` is a driver login the office hasn't linked: the server has nothing of theirs to send. */
async function signInAs(page: Page, role: "driver" | "staff" | "admin", { linked = true } = {}) {
  await installSmokeMocks(page);
  await page.route("**/api/auth/session", (route) =>
    route.fulfill({ json: { success: true, data: { id: `mock-${role}`, email: `${role}@example.test`, role, displayName: "Mock User" } } }),
  );
  // The server gives a driver only the month's diesel; the rest is null.
  if (role === "driver") {
    const none = (group: object) => Object.fromEntries(Object.keys(group).map((key) => [key, null]));
    await page.route("**/api/home/summary", (route) =>
      route.fulfill({
        json: successfulJson({
          ...HOME_SUMMARY,
          today_stats: { ...none(HOME_SUMMARY.today_stats), diesel_litres_month: 1240 },
          needs_you: none(HOME_SUMMARY.needs_you),
          money: null,
          coming_up: null,
        }),
      }),
    );
  }
  await page.route("**/api/drivers**", (route) =>
    route.fulfill({
      json: successfulJson(
        linked
          ? { data: [{ id: 1, name: "Narsimha Rao", phone: "9008000001", place: "Uppal", is_active: true }], total: 1 }
          : { data: [], total: 0 },
      ),
    }),
  );
  // A driver is sent their own row only; the office, everyone's.
  const marked = role === "driver" ? everyone.slice(0, linked ? 1 : 0) : everyone;
  await page.route("**/api/driver-attendance**", (route) => {
    const month = new URL(route.request().url()).searchParams.get("month");
    return route.fulfill({
      json: successfulJson(
        month
          ? { month: "2026-12", today: "2026-12-05", editable: role === "admin", drivers: linked ? [monthDriver] : [] }
          : { date: "2026-12-05", today: "2026-12-05", editable: role === "admin", drivers: marked },
      ),
    });
  });
}

for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
  test(`the office picks a driver for a fill; a driver's is their own, at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const phone = viewport.width < 768;
    const picker = page.getByPlaceholder(phone ? "Search drivers..." : "Choose a driver");
    await signInAs(page, "staff");
    await page.goto("/admin/diesel-records?new=fill");
    await picker.click();
    await expect(page.getByRole("option", { name: /Narsimha Rao/ })).toBeVisible();
    await expect(page.getByText(phone ? "Add New Driver" : "Add a driver")).toBeVisible();

    await page.unrouteAll({ behavior: "ignoreErrors" });
    await signInAs(page, "driver");
    await page.goto("/admin/diesel-records?new=fill");
    await expect(page.getByTestId("diesel-own-name")).toHaveValue("Narsimha Rao");
    await expect(page.getByTestId("diesel-own-name")).toBeDisabled();
    await expect(picker).toHaveCount(0);
  });

  test(`a driver's attendance is only their own, with nothing to search or filter, at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await signInAs(page, "driver");
    await page.goto("/admin/attendance");
    await expect(page.getByText("Marked by the office. Ask them if something is wrong.")).toBeVisible();
    await expect(page.getByText("Narsimha Rao").filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByPlaceholder(/Search/)).toHaveCount(0);
    await expect(page.getByRole("radio", { name: /Unmarked|Not marked/ })).toHaveCount(0);
    await expect(page.getByText(/of 1 marked/)).toHaveCount(0);
  });

  test(`a driver's login that isn't linked says so, at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await signInAs(page, "driver", { linked: false });
    await page.goto("/admin/attendance");
    await expect(page.getByText("This login isn’t linked to you yet")).toBeVisible();
    await page.goto("/admin/diesel-records?new=fill");
    await expect(page.getByText(/so a fill can’t be saved/)).toBeVisible();
    await expect(page.getByRole("dialog").getByRole("button", { name: /Save|Create/ }).last()).toBeDisabled();
  });
}

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("a driver's Home shows today, their month and Add diesel fill", async ({ page }) => {
    await signInAs(page, "driver");
    await page.goto("/admin");
    const hero = page.getByTestId("driver-home-hero");
    await expect(hero.getByRole("heading", { name: "Hi, Narsimha" })).toBeVisible();
    await expect(hero.getByText("Sat, 5 Dec · Driver")).toBeVisible();
    await expect(page.getByTestId("driver-home-today")).toContainText("Shift A + B");
    await expect(page.getByTestId("driver-home-month")).toContainText("December so far");
    await expect(page.getByTestId("driver-home-month")).toContainText("1full days0absent3leave");
    for (const absent of ["home-today", "home-search", "home-needs"]) await expect(page.getByTestId(absent)).toHaveCount(0);

    await page.getByTestId("driver-home-add-fill").click();
    await expect(page.getByRole("dialog").getByTestId("diesel-own-name")).toHaveValue("Narsimha Rao");
  });

  test("Home of a login that isn't linked asks for that, and offers no fill", async ({ page }) => {
    await signInAs(page, "driver", { linked: false });
    await page.goto("/admin");
    await expect(page.getByTestId("driver-home-not-linked")).toBeVisible();
    await expect(page.getByTestId("driver-home-add-fill")).toHaveCount(0);
  });

  test("a driver's bar is Home, Attendance, Diesel and More, with no +", async ({ page }) => {
    await signInAs(page, "driver");
    await page.goto("/admin");
    const bar = page.getByTestId("admin-bottom-nav");
    await expect(bar.locator("a, button")).toHaveText(["Home", "Attendance", "Diesel", "More"]);

    await page.getByTestId("bottom-nav-diesel").click();
    await expect(page.getByTestId("bottom-nav-diesel")).toHaveAttribute("aria-current", "page");
    // A tab's page has the large title and no way "back".
    await expect(page.getByTestId("admin-mobile-topbar")).toHaveAttribute("data-shape", "tab");
    await expect(page.getByTestId("admin-diesel-add-btn")).toHaveText("Add fill");
  });

  test("Home's Attendance row opens the month, for everyone", async ({ page }) => {
    await signInAs(page, "driver");
    await page.goto("/admin");
    await page.getByTestId("driver-home-attendance").getByRole("link").click();
    await expect(page.getByRole("radio", { name: "Month" })).toBeChecked();
    await expect(page.getByText("Narsimha Rao")).toBeVisible();
    await expect(page.getByText("Tap a day to open it")).toBeVisible();
  });

  test("staff keep the + and have no Diesel tab", async ({ page }) => {
    await signInAs(page, "staff");
    await page.goto("/admin");
    await expect(page.getByTestId("bottom-nav-create")).toBeVisible();
    await expect(page.getByTestId("bottom-nav-diesel")).toHaveCount(0);
    await expect(page.getByTestId("home-search")).toBeVisible();
  });

  test("a driver reads attendance without buttons that do nothing", async ({ page }) => {
    await signInAs(page, "driver");
    await page.goto("/admin/attendance");
    const row = page.getByTestId("attendance-row-1");
    await expect(row).toContainText("Full day");
    await expect(page.getByText("Marked by the office. Ask them if something is wrong.")).toBeVisible();
    await expect(row.getByRole("button")).toHaveCount(0);
    await expect(page.getByTestId("attendance-row-2")).toHaveCount(0);

    await page.getByText("Month", { exact: true }).click();
    await expect(page.getByText("Tap a day to open it")).toBeVisible();
    await expect(page.getByText("Tap a day to change it")).toHaveCount(0);
  });

  test("an admin still gets the marking buttons", async ({ page }) => {
    await signInAs(page, "admin");
    await page.goto("/admin/attendance");
    await expect(page.getByRole("button", { name: "Full day, Ravi Teja" })).toBeVisible();
    await page.getByText("Month", { exact: true }).click();
    await expect(page.getByText("Tap a day to change it")).toBeVisible();
  });
});
