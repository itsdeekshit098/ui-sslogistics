import { test, expect } from "@playwright/test";
import { installTripsMocks } from "../../fixtures/trips.fixtures";

/**
 * New booking on a phone: Save is never greyed out with no reason (pressing
 * it shows what is missing), Swap sits on the Route heading, and the sheet's
 * fields and buttons share one edge. Fully mocked.
 */
test.use({ viewport: { width: 390, height: 780 } });

test("New booking on a phone says what is missing and lines up", async ({ page }) => {
  await installTripsMocks(page);
  await page.goto("/admin/trip-bookings");
  await page.getByTestId("admin-mobile-topbar").getByRole("button", { name: /New booking/i }).click();
  const sheet = page.getByRole("dialog");

  const save = sheet.getByRole("button", { name: "Save booking" });
  await expect(save).toBeEnabled();
  await save.click();
  await expect(sheet.getByText("Customer name is required")).toBeVisible();

  // Swap is on the Route heading's line, so From and To sit together.
  const swap = await sheet.getByRole("button", { name: "Swap From and To locations" }).boundingBox();
  const route = await sheet.getByText("Route", { exact: true }).boundingBox();
  expect(Math.abs(swap!.y + swap!.height / 2 - (route!.y + route!.height / 2))).toBeLessThan(4);

  // One edge for the fields and the footer buttons: 1.25rem, drawn at 20px
  // now that phones draw at the browser's size (decision 0030).
  const field = await sheet.locator("#booking-customer-name").boundingBox();
  const cancel = await sheet.getByRole("button", { name: "Cancel" }).boundingBox();
  expect(field!.x).toBe(20);
  expect(cancel!.x).toBe(20);

  // A picked chip says so.
  await sheet.getByRole("button", { name: "Tomorrow" }).click();
  await expect(sheet.getByRole("button", { name: "Tomorrow" })).toHaveAttribute("aria-pressed", "true");
});
