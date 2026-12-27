import { expect, test } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

const vehicles = [
  { id: 1, vehicle_number: "KA05MN4421", company: "Tata", model: "LPT 1613", status: "Active" },
  { id: 2, vehicle_number: "KA01AB1234", company: "Ashok Leyland", model: "Dost", status: "Active" },
];

function fill(id: number, vehicleId: number, date: string, kml: number | null) {
  const v = vehicles.find((x) => x.id === vehicleId)!;
  return {
    id, vehicle_id: vehicleId, driver_name: "Mahesh R", fill_date: date, fill_type: "full",
    fuel_litres: 120, price_per_l: 92.4, current_odo: 40000 + id * 300, station: "HP Hosur Rd",
    payment_method: "UPI", receipt_number: null, notes: null, amount: 11088, prev_odo: 39700 + id * 300,
    distance: 300, kml, expected_kml: 4.5, dev_pct: kml ? Math.round(((kml - 4.5) / 4.5) * 100) : null,
    cost_per_km: 36.96, cycle_distance: 300, cycle_fuel: 120, cycle_id: id, cycle_status: "closed",
    verified_by: null, created_by: null, created_at: date, updated_at: date,
    vehicles: { vehicle_number: v.vehicle_number, company: v.company, model: v.model, expected_kml: 4.5, tank_capacity: 300 },
  };
}

const requests: string[] = [];

test.beforeEach(async ({ page }) => {
  requests.length = 0;
  await installSmokeMocks(page);
  await page.route("**/api/vehicles/all**", (route) =>
    route.fulfill({ contentType: "application/json", body: JSON.stringify(successfulJson(vehicles)) }),
  );
  await page.route("**/api/diesel-records**", (route) => {
    const url = new URL(route.request().url());
    requests.push(url.search);
    const vehicleId = Number(url.searchParams.get("vehicle_id")) || null;
    const all = [fill(3, 1, "2026-06-14T09:00:00Z", 4.8), fill(2, 2, "2026-06-12T09:00:00Z", 3.9), fill(1, 1, "2026-06-10T09:00:00Z", null)];
    const data = vehicleId ? all.filter((r) => r.vehicle_id === vehicleId) : all;
    return route.fulfill({ contentType: "application/json", body: JSON.stringify(successfulJson({ data, total: data.length })) });
  });
});

for (const viewport of [{ width: 1280, height: 800 }, { width: 800, height: 900 }]) {
  test(`opens on every vehicle's latest fills, and a vehicle number narrows it at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/admin/diesel-records");

    await expect(page.getByRole("heading", { name: "Diesel", exact: true })).toBeVisible();
    await expect(page.getByText("Select a Vehicle")).toHaveCount(0);
    expect(requests[0]).not.toContain("vehicle_id");

    await page.getByTestId("diesel-vehicle-filter-2").filter({ visible: true }).click();

    await expect(page.getByRole("heading", { name: "Diesel · KA 01 AB 1234" })).toBeVisible();
    await expect(page).toHaveURL(/vehicle_id=2/);
    expect(requests.at(-1)).toContain("vehicle_id=2");
  });
}

test("on a phone, fills are grouped by day and a fill's plate narrows the list to that vehicle", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/admin/diesel-records");

  await expect(page.getByTestId("diesel-row-3")).toBeVisible();
  await expect(page.getByTestId("diesel-row-2")).toContainText("3.9 km/L · low");
  expect(requests[0]).not.toContain("vehicle_id");

  await page.getByTestId("diesel-row-2").click();
  await page.getByRole("button", { name: "Show only KA01AB1234" }).click();

  await expect(page).toHaveURL(/vehicle_id=2/);
  expect(requests.at(-1)).toContain("vehicle_id=2");
  await expect(page.getByTestId("diesel-row-3")).toHaveCount(0);
});
