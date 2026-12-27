import { expect, test, type Page, type Route } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

const answer = (route: Route, data: unknown) =>
  route.fulfill({ contentType: "application/json", body: JSON.stringify(successfulJson(data)) });

const vehicle = {
  id: 5,
  vehicle_number: "AP01AA1013",
  vehicle_type: "BUS",
  seating_capacity: 45,
  company: "Tata",
  model: "Starbus",
  status: "Active",
  fc_end_date: "2027-03-01",
  fc_status: "active",
  insurance_end_date: "2026-01-01",
  insurance_status: "expired",
  permit_url: "5/permit.pdf",
  permit_end_date: "2026-01-05",
  permit_status: "expired",
};

for (const [screen, viewport] of [
  ["desktop", { width: 1280, height: 800 }],
  ["phone", { width: 390, height: 844 }],
] as const) {
  test(`a vehicle's page gathers its history on ${screen}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await installSmokeMocks(page);
    const asked: string[] = [];
    await page.route(/\/api\/(vehicles|diesel-records|repair-records|trip-bookings|loans)\?/, (route) => {
      const url = new URL(route.request().url());
      asked.push(url.pathname + url.search);
      if (url.pathname === "/api/vehicles") return answer(route, { data: [vehicle], total: 1 });
      if (url.pathname === "/api/diesel-records") {
        return answer(route, {
          data: [{ id: 1, fill_date: "2026-08-05T10:00:00Z", fuel_litres: 40, amount: 3800, current_odo: 900, kml: 4.2 }],
          total: 1,
        });
      }
      return answer(route, { data: [], total: 0 });
    });

    await page.goto("/admin/vehicles/5");

    if (screen === "desktop") {
      await expect(page.getByRole("gridcell", { name: "40 L" })).toBeVisible();
      await expect(page.getByRole("gridcell", { name: "₹3,800" })).toBeVisible();
      // Insurance has dates but no file, so only the permit counts as ended.
      const papers = page.getByRole("region", { name: "Papers" });
      await expect(papers.getByText("1 ended · 5 not added")).toBeVisible();
      await expect(papers.getByText(/^Ended \d+ days ago$/)).toBeVisible();
      for (const paper of ["FC", "Insurance", "Pollution", "Road tax"]) await expect(papers.getByRole("button", { name: paper, exact: true })).toBeVisible();
      await expect(page.getByText("No repairs recorded for this vehicle.")).toBeVisible();
    } else {
      // A phone shows each history under its own tab; the fill is a row under Diesel.
      await expect(page.getByTestId("vehicle-tile-mileage")).not.toContainText("no fills yet");
      await page.getByRole("radio", { name: /Diesel/ }).click();
      await expect(page.getByText("40 L", { exact: true })).toBeVisible();
      await expect(page.getByText("₹3,800")).toBeVisible();
      await expect(page.getByTestId("vehicle-paper-permit_url")).toContainText(/Ended \d+ days ago/);
      await expect(page.getByTestId("vehicle-papers-summary")).toHaveText("1 ended · 5 not added");
      await page.getByRole("radio", { name: /Repairs/ }).click();
      await expect(page.getByText("No repairs recorded.")).toBeVisible();
    }
    for (const path of ["diesel-records", "repair-records", "trip-bookings", "loans"]) {
      expect(asked.some((u) => u.startsWith(`/api/${path}?vehicle_id=5`))).toBe(true);
    }
  });
}

/** Days from today in India, as the server's dates are. */
const inDays = (n: number) =>
  new Date(Date.now() + n * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

const file = (key: string) => ({ [`${key}_url`]: `5/${key}.pdf` });
const dated = (key: string, days: number, status: string) => ({
  ...file(key),
  [`${key}_start_date`]: inDays(days - 365),
  [`${key}_end_date`]: inDays(days),
  [`${key}_status`]: status,
});
const PLAIN = { ...vehicle, fc_end_date: null, fc_status: null, insurance_end_date: null, insurance_status: null, permit_url: null, permit_end_date: null, permit_status: null };

async function openVehicle(page: Page, papers: object, role?: "staff") {
  await page.setViewportSize({ width: 390, height: 844 });
  await installSmokeMocks(page);
  if (role) await page.route("**/api/auth/session", (route) => answer(route, { id: "e2e-user", email: "staff@example.test", role, displayName: "Staff" }));
  await page.route("**/api/vehicles/all", (route) => answer(route, [{ id: 5, vehicle_number: "AP01AA1013", vehicle_type: "BUS" }]));
  await page.route(/\/api\/(vehicles|diesel-records|repair-records|trip-bookings|loans)\?/, (route) =>
    answer(route, new URL(route.request().url()).pathname === "/api/vehicles" ? { data: [{ ...PLAIN, ...papers }], total: 1 } : { data: [], total: 0 }),
  );
  await page.goto("/admin/vehicles/5");
  await expect(page.getByTestId("vehicle-papers")).toBeVisible();
}

test.describe("the Papers card on a phone", () => {
  const MIXED = { ...dated("fc", -7, "expired"), ...dated("permit", 1, "expiring_soon"), ...dated("tax", 200, "active"), ...file("rc") };

  test("a row opens the paper, Renew opens its upload, + opens the upload of a missing one", async ({ page }) => {
    await openVehicle(page, MIXED);
    await expect(page.getByTestId("vehicle-papers-summary")).toHaveText("1 ended · 1 ending soon · 2 not added");
    await expect(page.locator('[data-testid^="vehicle-paper-"]').first()).toContainText("Ended 7 days ago");
    await expect(page.getByTestId("vehicle-paper-permit_url")).toContainText("Ends tomorrow");

    const sheet = page.getByTestId("document-sheet");
    await page.getByTestId("vehicle-paper-fc_url").getByRole("button", { name: /^FC/ }).click();
    await expect(sheet.getByTestId("document-sheet-replace")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);

    await page.getByRole("button", { name: "Renew FC" }).click();
    await expect(sheet.getByText("Take photo")).toBeVisible();
    await expect(sheet.getByRole("button", { name: "Keep the current one" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);

    await page.getByRole("button", { name: "Add Insurance" }).click();
    await expect(sheet.getByText("Take photo")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);

    await page.getByTestId("vehicle-papers-fine").click();
    await expect(page.getByTestId("papers-sheet")).toBeVisible();
  });

  test("with all six fine it says only that, and which ends next", async ({ page }) => {
    const rest = ["rc", "permit", "pollution", "tax"].reduce((all, key) => ({ ...all, ...file(key) }), {});
    await openVehicle(page, { ...rest, ...dated("fc", 300, "active"), ...dated("insurance", 100, "active") });
    const card = page.getByTestId("vehicle-papers");
    await expect(card).toContainText("All 6 are fine");
    await expect(card).toContainText(/Next to end: Insurance, \w+ \d{4}/);
    await expect(card.getByText("Tap to add")).toHaveCount(0);
    await expect(page.getByTestId("vehicle-papers-summary")).toHaveCount(0);
  });

  test("the bar logs a repair or adds diesel, each with this vehicle in the form", async ({ page }) => {
    await openVehicle(page, MIXED, "staff");
    await expect(page.getByTestId("vehicle-actions").getByRole("button")).toHaveText(["Log repair", "Add diesel"]);
    await expect(page.getByRole("button", { name: "Renew FC" })).toBeVisible();
    await page.getByTestId("vehicle-log-repair").click();
    await expect(page).toHaveURL(/\/admin\/repair-records\?vehicle_id=5$/);
    await expect(page.getByRole("dialog").getByLabel(/^Vehicle/).first()).toHaveValue("AP01AA1013");
  });
});
