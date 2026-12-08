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

test.describe("document preview on a phone", () => {
  test.beforeEach(async ({ page }) => {
    // The first describe's list stands in for the seeded vehicles; drop it.
    await page.unroute("**/api/vehicles?*");
    await page.goto("/admin/vehicles");
    await expect(page.getByText("MK01DEL0001")).toBeVisible();
  });

  test("fills the sheet, with the title, Download and × on one line", async ({ page }) => {
    // On a phone a row opens the vehicle; its "⋯" sheet has Documents.
    await page.getByRole("listitem").filter({ hasText: "MK01DEL0001" }).getByRole("button", { name: "Actions" }).click();
    await page.getByRole("dialog").getByText("Documents", { exact: true }).click();
    const card = page.getByRole("dialog").filter({ hasText: "Document Management" })
      .getByRole("heading", { name: "Insurance", exact: true })
      .locator("xpath=../..");
    await card.locator("input[type=file]").setInputFiles({ name: "doc.png", mimeType: "image/png", buffer: Buffer.from("png-bytes") });
    await card.getByRole("button", { name: "View" }).click();

    const preview = page.getByRole("dialog").filter({ hasText: "Download" });
    await expect(preview.locator("img")).toBeVisible();
    // The sheet slides up; measure it once it has settled.
    await expect.poll(async () => (await preview.boundingBox())!.y).toBeLessThan(844 * 0.1);
    await preview.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
    const box = await preview.boundingBox();
    // 92dvh of an 844px screen: the sheet's full height, not a strip.
    expect(box!.height).toBeGreaterThan(844 * 0.9);

    // The title, Download and the × sit on one line, as in every phone sheet.
    const middle = async (l: import("@playwright/test").Locator) => {
      const b = (await l.boundingBox())!;
      return b.y + b.height / 2;
    };
    const close = await middle(preview.getByRole("button", { name: /close/i }));
    expect(Math.abs((await middle(preview.getByRole("link", { name: "Download document" }))) - close)).toBeLessThan(1);
    expect(Math.abs((await middle(preview.getByRole("heading", { name: "Insurance" }))) - close)).toBeLessThan(2);
  });
});

test.describe("photo viewer on a phone", () => {
  test.beforeEach(async ({ page }) => {
    await page.unroute("**/api/vehicles?*");
    await page.goto("/admin/vehicles");
    await expect(page.getByText("MK01DEL0001")).toBeVisible();
  });

  test("fills the sheet, with the name, Download and × on one line", async ({ page }) => {
    await page.getByRole("listitem").filter({ hasText: "MK01DEL0001" }).getByRole("button", { name: "Actions" }).click();
    await page.getByRole("dialog").getByText("Images", { exact: true }).click();
    const gallery = page.getByRole("dialog").filter({ hasText: "Vehicle photos" });
    await gallery.locator("input[type=file]").setInputFiles({ name: "front.png", mimeType: "image/png", buffer: Buffer.from("a") });
    await gallery.locator("img").first().click();

    const viewer = page.getByRole("dialog").last();
    await expect.poll(async () => (await viewer.boundingBox())!.y).toBeLessThan(844 * 0.1);
    await viewer.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
    expect((await viewer.boundingBox())!.height).toBeGreaterThan(844 * 0.9);

    const middle = async (l: import("@playwright/test").Locator) => {
      const b = (await l.boundingBox())!;
      return b.y + b.height / 2;
    };
    const close = await middle(viewer.getByRole("button", { name: /close/i }));
    expect(Math.abs((await middle(viewer.getByRole("link", { name: "Download" }))) - close)).toBeLessThan(1);
    expect(Math.abs((await middle(viewer.getByText("front.png", { exact: true }))) - close)).toBeLessThan(2);
    await page.screenshot({ path: "test-results/photo-viewer-phone.png", clip: { x: 0, y: 60, width: 390, height: 80 } });
  });
});
