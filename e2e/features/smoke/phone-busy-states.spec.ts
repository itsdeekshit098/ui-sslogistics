import { expect, test, type Route } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { installVehiclesMocks } from "../../fixtures/vehicles.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

/**
 * Every download and every action that waits on the server shows that it is
 * working (Dec 2026): the button spins and can't be pressed twice, then
 * settles. Fully mocked; each request is held back until the test lets it go.
 */
test.use({ viewport: { width: 390, height: 844 }, locale: "en-GB" });

test("a paper's Download spins until the file has arrived", async ({ page }) => {
  await installVehiclesMocks(page);
  const held: Route[] = [];
  await page.route("**/api/vehicles/documents/view**", (route) => {
    held.push(route);
  });
  await page.goto("/admin/vehicles");
  await page.getByText(/^MK ?01 ?DEL ?0001$/).waitFor();
  await page.getByRole("listitem").filter({ hasText: /MK ?01 ?DEL ?0001/ }).getByRole("button", { name: "Actions" }).click();
  await page.getByRole("dialog").getByText("Documents", { exact: true }).click();
  await page.getByTestId("papers-add-insurance_url").click();
  const sheet = page.getByTestId("document-sheet");
  await sheet.getByLabel(/Choose a file for the insurance/).setInputFiles({ name: "doc.png", mimeType: "image/png", buffer: Buffer.from("png") });

  const download = sheet.getByTestId("document-sheet-download");
  await download.click();
  await expect(download).toHaveAttribute("aria-busy", "true");
  await expect(download.locator('[role="status"], [data-ui="spinner"]').first()).toBeVisible();
  await expect.poll(() => held.length).toBe(1);

  const saved = page.waitForEvent("download");
  await held[0].fulfill({ status: 200, contentType: "image/png", headers: { "Content-Disposition": 'attachment; filename="insurance.png"' }, body: "png" });
  expect((await saved).suggestedFilename()).toBe("insurance.png");
  await expect(download).not.toHaveAttribute("aria-busy", "true");
});

test("Mark fixed keeps its sheet open with a spinner until the server answers", async ({ page }) => {
  await installSmokeMocks(page);
  const row = {
    id: 41, vehicle_id: 1, repair_date: "2026-12-01", category: "Mechanical", issues: ["Clutch"], description: null,
    cost: 1000, status: "Open", technician_id: null, created_by: null, updated_by: null,
    created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z", vehicles: { vehicle_number: "TS09UD0456", company: "", model: "" },
  };
  await page.route("**/api/repair-records?**", (route) =>
    route.fulfill({ contentType: "application/json", body: JSON.stringify(successfulJson({ data: [row], total: 1, summary: { totalCount: 1, totalCost: 1000, electricalCost: 0, mechanicalCost: 1000, openCount: 1, closedCount: 0 } })) }),
  );
  const held: Route[] = [];
  await page.route("**/api/repair-records", (route) => {
    if (route.request().method() !== "PUT") return route.fallback();
    held.push(route);
  });
  await page.goto("/admin/repair-records");
  await page.getByText("Clutch").first().click();
  const fix = page.getByRole("menuitem", { name: /Mark fixed/ });
  await fix.click();

  await expect(fix).toHaveAttribute("aria-busy", "true");
  await expect(page.getByRole("menu")).toBeVisible();
  await expect.poll(() => held.length).toBe(1);
  await held[0].fulfill({ contentType: "application/json", body: JSON.stringify(successfulJson({ ...row, status: "Closed" })) });
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(page.getByText("Marked fixed")).toBeVisible();
});

test("Home starts with the search, with no greeting, date or role", async ({ page }) => {
  await installSmokeMocks(page);
  await page.goto("/admin");
  await expect(page.getByTestId("mobile-dashboard")).toBeVisible();
  await expect(page.getByText(/^Good (morning|afternoon|evening)/)).toHaveCount(0);
  await expect(page.getByText(/· (Super admin|Admin|Staff|Driver)$/)).toHaveCount(0);
});

test("Today counts trips to close and vehicles with insurance or FC due, and each opens its list", async ({ page }) => {
  await installSmokeMocks(page);
  await page.goto("/admin");
  const today = page.getByTestId("home-today");
  await expect(today.getByRole("link", { name: /Trips\s*1\s*to close/ })).toBeVisible();
  await expect(today.getByRole("link", { name: /Insurance \/ FC\s*1\s*vehicle due/ })).toBeVisible();
  await expect(today).not.toContainText("Diesel");

  await today.getByRole("link", { name: /Insurance \/ FC/ }).click();
  await expect(page).toHaveURL(/\/admin\/vehicles\?papers=due/);
  await expect(page.getByTestId("vehicles-papers-notice")).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => performance.getEntriesByType("resource").some((e) => e.name.includes("/api/vehicles?") && e.name.includes("papers=due")))).toBe(true);

  await page.goto("/admin");
  await today.getByRole("link", { name: /Trips/ }).click();
  await expect(page).toHaveURL(/\/admin\/trip-bookings\?tab=to_close/);
  await expect(page.getByRole("radio", { name: /To close/ })).toHaveAttribute("aria-checked", "true");
});
