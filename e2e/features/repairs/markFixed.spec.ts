import { expect, test, type Page } from "@playwright/test";
import { successfulJson } from "../../fixtures/mockEnvelope";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";

const VEHICLE = { id: 1, vehicle_number: "TS09UD0456", vehicle_type: "BUS", status: "Maintenance" };
const REPAIR = {
  id: 11,
  vehicle_id: 1,
  repair_date: "2026-11-18",
  category: "mechanical",
  issues: ["Clutch slipping"],
  cost: 18650,
  status: "Open",
  technician_id: 1,
  vehicles: { ...VEHICLE },
  technicians: { id: 1, name: "Mahesh", phone: null },
};
const OTHER = { ...REPAIR, id: 12, issues: ["Brakes"], repair_date: "2026-12-20" };

/** Every write the page sends, as "METHOD path body". */
async function open(page: Page, { vehicle = {}, repairs = [REPAIR], role = "admin", roadFails = 0 }: { vehicle?: object; repairs?: object[]; role?: string; roadFails?: number } = {}) {
  const writes: string[] = [];
  let failures = roadFails;
  await page.setViewportSize({ width: 1280, height: 900 });
  await installSmokeMocks(page);
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: successfulJson({ id: "e2e-user", email: "e2e@example.test", role, display_name: "E2E" }) }));
  await page.route("**/api/vehicles?**", (route) => route.fulfill({ json: successfulJson({ data: [{ ...VEHICLE, ...vehicle }], total: 1 }) }));
  await page.route("**/api/repair-records**", (route) => {
    const req = route.request();
    if (req.method() !== "GET") {
      writes.push(`${req.method()} repair ${req.postData()}`);
      return route.fulfill({ json: successfulJson({ id: 11 }) });
    }
    const summary = { totalCost: 18650, electricalCost: 0, mechanicalCost: 18650, totalCount: 1, openCount: 1, closedCount: 0 };
    return route.fulfill({ json: successfulJson({ data: repairs, total: repairs.length, summary }) });
  });
  await page.route("**/api/vehicles/1/back-on-road", (route) => {
    writes.push(`road ${route.request().postData()}`);
    if (failures-- > 0) return route.fulfill({ status: 500, json: { success: false, error: "Internal server error" } });
    return route.fulfill({ json: successfulJson({ status: "Active", changed: true }) });
  });
  await page.goto("/admin/repair-records");
  await expect(page.getByRole("heading", { name: "Repairs", exact: true })).toBeVisible();
  return writes;
}

const dialog = (page: Page) => page.getByRole("dialog", { name: "Is this repair fixed?" });
const markFixed = (page: Page) => page.getByTestId("repair-records-fix-btn-11").click();
const confirm = (page: Page) => dialog(page).getByTestId("mark-fixed-confirm");

test("a vehicle in maintenance is asked about, and goes back on the road", async ({ page }) => {
  const writes = await open(page);
  await markFixed(page);
  await expect(dialog(page).getByRole("radio", { name: "Back on the road" })).toBeChecked();
  await confirm(page).dblclick();
  await expect(dialog(page)).toHaveCount(0);
  expect(writes).toEqual(['PUT repair {"id":11,"status":"Closed"}', 'road {"repair_id":11}']);
});

test("another open repair is named and keeps the vehicle in maintenance", async ({ page }) => {
  const writes = await open(page, { repairs: [REPAIR, OTHER], vehicle: { fc_status: "expired" } });
  await markFixed(page);
  await expect(dialog(page).getByText(/Another repair on .* is still open: Brakes, since 20 Dec\./)).toBeVisible();
  await expect(dialog(page).getByRole("radio", { name: "Still in maintenance" })).toBeChecked();
  await expect(dialog(page).getByText("Its FC has ended. Renew it before it runs again.")).toBeVisible();
  await expect(dialog(page).getByRole("button", { name: "Papers" })).toBeVisible();
  await confirm(page).click();
  await expect(dialog(page)).toHaveCount(0);
  expect(writes).toHaveLength(1);
});

test("a vehicle that is not in maintenance is not asked about", async ({ page }) => {
  const writes = await open(page, { vehicle: { status: "Active", fc_status: "expired" } });
  await markFixed(page);
  await expect(confirm(page)).toBeEnabled();
  await expect(dialog(page).getByText(/Where is it now/)).toHaveCount(0);
  await expect(dialog(page).getByText(/ended/)).toHaveCount(0);
  await confirm(page).click();
  await expect(dialog(page)).toHaveCount(0);
  expect(writes).toHaveLength(1);
});

test("when only the vehicle's status fails, it says so and tries only that again", async ({ page }) => {
  const writes = await open(page, { roadFails: 1 });
  await markFixed(page);
  await confirm(page).click();
  await expect(dialog(page).getByText(/The repair is marked fixed, but the vehicle is still marked Maintenance/)).toBeVisible();
  await dialog(page).getByRole("button", { name: "Try again" }).click();
  await expect(dialog(page)).toHaveCount(0);
  expect(writes.map((w) => w.split(" ")[0])).toEqual(["PUT", "road", "road"]);
});

test("staff see what is open but cannot mark it", async ({ page }) => {
  await open(page, { role: "staff" });
  await expect(page.getByText("Open", { exact: true }).first()).toBeVisible();
  await expect(page.getByTestId("repair-records-fix-btn-11")).toHaveCount(0);
});
