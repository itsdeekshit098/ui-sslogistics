import { expect, test, type Page } from "@playwright/test";
import { installTripsMocks } from "../../fixtures/trips.fixtures";

/** New Booking always answers a click, even when the dialog's code is slow or missing. */
const CODE = /_next\/static\/.*tripBookingModal|_next\/static\/chunks\/.*\.js/;

async function open(page: Page) {
  await installTripsMocks(page);
  // Holds back the background download, so the click comes first.
  await page.addInitScript(() => {
    window.requestIdleCallback = () => 0;
  });
  await page.goto("/admin/trip-bookings");
  const button = page.getByTestId("trip-bookings-add-btn");
  await button.waitFor();
  await page.waitForLoadState("load");
  return button;
}

test("a slow dialog shows a spinner, and extra clicks don't close it", async ({ page }) => {
  const button = await open(page);
  await page.route(CODE, async (route) => {
    await new Promise((done) => setTimeout(done, 2_000));
    await route.continue();
  });
  const box = (await button.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.click(x, y);
  await expect(page.getByRole("dialog").getByText("Opening…")).toBeVisible();
  for (let i = 0; i < 3; i++) await page.mouse.click(x, y);
  await expect(page.getByRole("dialog").getByText("New Trip Booking")).toBeVisible();
});

test("a missing dialog offers a reload, and a second try can succeed", async ({ page }) => {
  const button = await open(page);
  await page.route(CODE, (route) => route.fulfill({ status: 404, body: "" }));
  await button.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "Reload page" })).toBeVisible();
  await dialog.getByRole("button", { name: "Close", exact: true }).last().click();
  await expect(dialog).toBeHidden();
  await page.unroute(CODE);
  await button.click();
  await expect(dialog.getByText("New Trip Booking")).toBeVisible();
});

test("a double click opens the dialog and leaves it open", async ({ page }) => {
  const button = await open(page);
  await button.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("New Trip Booking")).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  const box = (await button.boundingBox())!;
  await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
  await expect(dialog.getByText("New Trip Booking")).toBeVisible();
  await page.waitForTimeout(600);
  await expect(dialog).toBeVisible();
});
