import { expect, test } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";
import { installVehiclesMocks } from "../../fixtures/vehicles.fixtures";
import { openDriver, openSalaryPage } from "../../pages/salariesPage";

/**
 * On a phone, a confirm shows the record, says what will happen, and offers
 * "Keep it" beside one red button that names the action. Fully mocked.
 */
test.use({ viewport: { width: 390, height: 844 }, locale: "en-GB" });

test("cancelling a booking says the advance is not returned, and keeps a refusal on screen", async ({ page }) => {
  await installSmokeMocks(page);
  const booking = {
    id: 1, status: "confirmed", start_date: "2030-12-20", end_date: null, customer_name: "Kakatiya Textiles", customer_phone: null,
    from_location: "Warangal", to_location: "Hyderabad", vehicle_type: "BUS", vehicle_id: 1, driver_id: 1, quoted_amount: 20000, advance_amount: 5000,
    vehicles: { vehicle_number: "TS09UB4521", company: "Ashok Leyland", model: "Falcon" }, drivers: { id: 1, name: "Srinivas Goud", phone: null },
    created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z",
  };
  const sent: unknown[] = [];
  await page.route(/\/api\/trip-bookings(\?|$)/, (route) => {
    if (route.request().method() === "GET") {
      return route.fulfill({ json: successfulJson({ data: [booking], total: 1, summary: { upcomingCount: 1, overdueCount: 0 } }) });
    }
    sent.push(route.request().postDataJSON());
    return sent.length === 1
      ? route.fulfill({ status: 400, json: { success: false, error: "This trip is already closed" } })
      : route.fulfill({ json: successfulJson({ booking: { ...booking, status: "cancelled" } }) });
  });

  await page.goto("/admin/trip-bookings");
  await page.getByText("Kakatiya Textiles").click();
  await page.getByTestId("trip-sheet-cancel-1").click();

  const confirm = page.getByRole("dialog", { name: "Cancel this booking?" });
  await expect(confirm.getByTestId("confirm-record")).toContainText("Warangal → Hyderabad");
  await expect(confirm.getByTestId("confirm-record")).toContainText("Fri 20 Dec · Kakatiya Textiles");
  await expect(confirm.getByTestId("confirm-record")).toContainText("TS 09 UB 4521 · Srinivas Goud");
  await expect(confirm).toContainText("You received ₹5,000 as advance. Cancelling does not return it. Settle that with the customer.");

  // Both buttons are full height and on one line, the red one wider. The
  // sheet slides up, so measure once it has settled.
  await confirm.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
  const keep = (await confirm.getByRole("button", { name: "Keep it" }).boundingBox())!;
  const red = (await confirm.getByRole("button", { name: "Cancel booking" }).boundingBox())!;
  expect(red.width).toBeGreaterThan(keep.width);
  expect(Math.min(keep.height, red.height)).toBeGreaterThanOrEqual(44);
  expect(Math.abs(keep.y - red.y)).toBeLessThan(1);

  await confirm.getByRole("button", { name: "Cancel booking" }).click();
  await expect(confirm.getByText("This trip is already closed")).toBeVisible();
  await confirm.getByRole("button", { name: "Cancel booking" }).click();
  await expect(confirm).toBeHidden();
  expect(sent).toEqual([{ id: 1, status: "cancelled" }, { id: 1, status: "cancelled" }]);
});

test("deleting a paper names it and what the vehicle is left without; Keep it changes nothing", async ({ page }) => {
  await installVehiclesMocks(page);
  await page.goto("/admin/vehicles");
  await page.getByRole("listitem").filter({ hasText: /MK ?01 ?DEL ?0001/ }).getByRole("button", { name: "Actions" }).click();
  await page.getByRole("dialog").getByText("Documents", { exact: true }).click();
  await page.getByTestId("papers-add-insurance_url").click();
  const sheet = page.getByTestId("document-sheet");
  await sheet.getByLabel(/Choose a file for the insurance/).setInputFiles({ name: "doc.png", mimeType: "image/png", buffer: Buffer.from("png-bytes") });

  await page.getByTestId("document-sheet-delete").click();
  const confirm = page.getByRole("dialog", { name: "Delete this paper?" });
  await expect(confirm.getByTestId("confirm-record")).toContainText("Insurance");
  await expect(confirm).toContainText("MK 01 DEL 0001 shows as having no insurance paper. You can’t undo this.");
  await confirm.getByRole("button", { name: "Keep it" }).click();
  await expect(confirm).toBeHidden();
  await expect(page.getByTestId("document-sheet-delete")).toBeVisible();

  await page.getByTestId("document-sheet-delete").click();
  await confirm.getByRole("button", { name: "Delete paper" }).click();
  await expect(confirm).toBeHidden();
  await expect(sheet.getByLabel(/Choose a file for the insurance/)).toBeAttached();
  await expect(page.getByTestId("document-sheet-delete")).toHaveCount(0);
});

test("an advance is undone from a sheet, and the list says Undone, not Reversed", async ({ page }) => {
  const mocks = await openSalaryPage(page);
  await openDriver(page);
  await page.getByRole("dialog").getByRole("button", { name: "Add advance", exact: true }).click();
  await page.getByLabel("Amount (₹)").fill("1500");
  await page.getByRole("button", { name: "Record advance" }).click();
  await expect(page.getByText(/Advance · ₹1,500/)).toBeVisible();

  await page.getByRole("button", { name: "Undo", exact: true }).first().click();
  const confirm = page.getByRole("dialog", { name: "Undo this advance?" });
  await expect(confirm.getByTestId("confirm-record")).toContainText("₹1,500 · Advance");
  await expect(confirm).toContainText("The ₹1,500 is no longer taken off the June 2026 pay.");
  await confirm.getByRole("button", { name: "Undo advance" }).click();
  await expect(confirm).toBeHidden();
  await expect(page.getByText("Undone", { exact: true })).toBeVisible();
  await expect(page.getByText("Correction", { exact: true })).toBeVisible();
  await expect(page.getByText(/Revers/)).toHaveCount(0);
  expect(mocks.payloads.some(({ method, url }) => method === "POST" && /\/entries\/\d+\/reverse$/.test(url))).toBe(true);
});
