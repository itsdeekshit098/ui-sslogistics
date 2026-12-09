import { expect, test, type Route } from "@playwright/test";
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
      await expect(page.getByText("40 L · ₹3,800")).toBeVisible();
      await expect(page.getByText("Expired")).toBeVisible();
      await expect(page.getByText("No repairs recorded.")).toBeVisible();
    } else {
      // A phone shows each history under its own tab; the fill is a row under Diesel.
      await expect(page.getByTestId("vehicle-tile-mileage")).not.toContainText("no fills yet");
      await page.getByRole("radio", { name: /Diesel/ }).click();
      await expect(page.getByText("40 L", { exact: true })).toBeVisible();
      await expect(page.getByText("₹3,800")).toBeVisible();
      await expect(page.getByTestId("vehicle-tile-insurance")).toContainText(/Ended/);
      await page.getByRole("radio", { name: /Repairs/ }).click();
      await expect(page.getByText("No repairs recorded.")).toBeVisible();
    }
    for (const path of ["diesel-records", "repair-records", "trip-bookings", "loans"]) {
      expect(asked.some((u) => u.startsWith(`/api/${path}?vehicle_id=5`))).toBe(true);
    }
  });
}
