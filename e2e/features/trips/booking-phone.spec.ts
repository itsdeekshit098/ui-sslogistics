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
  await page.getByTestId("admin-mobile-topbar").getByRole("button", { name: /Book/i }).click();
  const sheet = page.getByRole("dialog");

  const save = sheet.getByRole("button", { name: "Book trip" });
  await expect(save).toBeEnabled();
  await save.click();
  await expect(sheet.getByText("Customer name is required")).toBeVisible();

  // Swap is on the Route heading's line, so From and To sit together. Both are
  // read in one frame, so the sheet rising or scrolling can't move one between reads.
  const [swap, route] = await sheet.evaluate((el) =>
    [
      el.querySelector('[aria-label="Swap From and To locations"]'),
      Array.from(el.querySelectorAll("*")).find((n) => n.childElementCount === 0 && n.textContent === "Route"),
    ].map((n) => {
      const r = n!.getBoundingClientRect();
      return { y: r.y, height: r.height };
    }),
  );
  expect(Math.abs(swap!.y + swap!.height / 2 - (route!.y + route!.height / 2))).toBeLessThan(4);

  // The sections are cards on the sheet's 16px edge, with the footer buttons
  // on the same edge, and the fields 16px inside their card.
  const field = await sheet.locator("#booking-customer-name").boundingBox();
  const cancel = await sheet.getByRole("button", { name: "Cancel" }).boundingBox();
  expect(cancel!.x).toBe(16);
  expect(field!.x).toBe(32);

  // Vehicle type is a plain dropdown on a phone too, and there are no
  // Today / Tomorrow shortcuts beside the date pickers.
  await expect(sheet.getByRole("button", { name: "Tomorrow" })).toHaveCount(0);
  await sheet.locator("#booking-vehicle-type").click();
  await page.getByRole("option", { name: "Bus" }).click();
  await expect(sheet.locator("#booking-vehicle-type")).toContainText("Bus");
});
