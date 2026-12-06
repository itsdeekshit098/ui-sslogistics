import { expect, test } from "@playwright/test";
import { installVehiclesMocks } from "../../fixtures/vehicles.fixtures";

/**
 * Vehicles at 390px: the list ends above the bottom bar, and the Add form's
 * sheet runs edge to edge (the form sets its own 95vw width for desktop).
 * Fully mocked.
 */
test.use({ viewport: { width: 390, height: 844 }, locale: "en-GB" });

test.beforeEach(async ({ page }) => {
  await installVehiclesMocks(page);
  // A full first page, so the list is taller than the screen.
  await page.route("**/api/vehicles?*", async (route) => {
    if (route.request().method() !== "GET") return route.fallback();
    const rows = Array.from({ length: 10 }, (_, i) => ({
      id: 700 + i,
      vehicle_number: `MK0${i}PHN00${i}`,
      vehicle_type: "BUS",
      seating_capacity: 40,
      status: "Active",
      fuel_type: "DIESEL",
      owner_type: "OWN",
      owner_name: "Mock Owner",
      owner_entity_id: 1,
      fc_end_date: null,
      insurance_end_date: null,
    }));
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true, data: { data: rows, total: 23, stats: null } }),
    });
  });
  await page.goto("/admin/vehicles");
  await expect(page.getByText("MK09PHN009")).toBeVisible();
});

test("the list's end clears the bottom bar, and the title is not repeated", async ({ page }) => {
  await expect(page.getByText("Vehicle List")).toHaveCount(0);

  await page.getByTestId("admin-main").evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  const more = page.getByRole("button", { name: "Load 10 more" });
  await expect(more).toBeVisible();
  const moreBox = await more.boundingBox();
  const navBox = await page.getByTestId("admin-bottom-nav").boundingBox();
  expect(moreBox!.y + moreBox!.height).toBeLessThanOrEqual(navBox!.y);
});

test("the Add form's sheet fills the width", async ({ page }) => {
  await page.getByTestId("admin-mobile-topbar").getByRole("button", { name: "Add Vehicle" }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet.getByRole("heading", { name: "Add New Vehicle" })).toBeVisible();
  const box = await sheet.boundingBox();
  expect(Math.round(box!.x)).toBe(0);
  expect(Math.round(box!.width)).toBe(390);
});
