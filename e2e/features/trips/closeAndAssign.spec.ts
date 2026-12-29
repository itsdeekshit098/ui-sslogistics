import { expect, test, type Page } from "@playwright/test";
import { installFullApp } from "../../fixtures/fullApp.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

/**
 * Closing a trip never fills in money nobody has paid, amounts carry commas,
 * and a trip without a vehicle can be given one from its own page. Fully mocked.
 */
const phone = { width: 390, height: 844 };
/** The first trip (₹12,34,567.50 agreed, ₹25,000 advance) has ended; the second starts the next day. */
const NOW = new Date("2026-06-19T06:00:00Z");

async function openTrips(page: Page) {
  await page.clock.setFixedTime(NOW);
  await installFullApp(page, "admin");
  await page.goto("/admin/trip-bookings");
}

test.describe("phone", () => {
  test.use({ viewport: phone });

  test("closing a trip starts with nothing received, and one tap fills in the balance", async ({ page }) => {
    await openTrips(page);
    await page.getByTestId("trip-bookings-card-complete-1").click();
    const form = page.getByRole("dialog", { name: "Close trip" });
    const received = form.getByLabel(/Balance received now/);
    await expect(received).toHaveValue("");
    await form.getByLabel("Diesel amount").fill("12000");
    await form.getByLabel("Driver amount").fill("3000");
    // No profit or loss is claimed before the money is in.
    await expect(form.getByTestId("trip-profit")).toContainText("—");

    const inFull = form.getByRole("button", { name: "Received in full, ₹12,09,567.50" });
    await inFull.click();
    await expect(received).toHaveValue("12,09,567.5");
    await expect(inFull).toHaveCount(0);
    await expect(form.getByTestId("trip-profit")).toContainText("12,19,567.50");

    // Part of it typed by hand: commas appear, and the cursor stays where it was.
    await received.fill("");
    await received.pressSequentially("345678");
    await expect(received).toHaveValue("3,45,678");
    await received.evaluate((el: HTMLInputElement) => el.setSelectionRange(0, 0));
    await received.pressSequentially("12");
    await expect(received).toHaveValue("1,23,45,678");
    // Neither delete key sticks at a comma.
    await received.evaluate((el: HTMLInputElement) => el.setSelectionRange(1, 1));
    await received.press("Delete");
    await received.press("Delete");
    await expect(received).toHaveValue("13,45,678");
    await received.evaluate((el: HTMLInputElement) => el.setSelectionRange(3, 3));
    await received.press("Backspace");
    await received.press("Backspace");
    await expect(received).toHaveValue("1,45,678");
    await expect(inFull).toBeVisible();
  });

  test("an empty balance is refused at the field, and nothing is saved", async ({ page }) => {
    const saves: string[] = [];
    page.on("request", (r) => r.method() !== "GET" && saves.push(r.url()));
    await openTrips(page);
    await page.getByTestId("trip-bookings-card-complete-1").click();
    const form = page.getByRole("dialog", { name: "Close trip" });
    await form.getByLabel("Diesel amount").fill("12000");
    await form.getByLabel("Driver amount").fill("3000");
    await form.getByRole("button", { name: "Close trip" }).click();
    await expect(form.getByText("Balance received is required (non-negative)")).toBeVisible();
    expect(saves.filter((url) => url.includes("/api/trip-bookings"))).toEqual([]);
  });

  test("a trip without a vehicle is given one of its type, and only that is saved", async ({ page }) => {
    await openTrips(page);
    const cars = [5, 6].map((id) => ({ id, vehicle_number: `TS09UC000${id}`, vehicle_type: "CAR", seating_capacity: 4, company: "Maruti", model: "Dzire", status: "Active", fuel_type: null, expected_kml: null, tank_capacity: null }));
    await page.route("**/api/vehicles/all", (r) => r.fulfill({ json: successfulJson([...cars, { ...cars[0], id: 7, vehicle_type: "BUS", vehicle_number: "TS09UB0007" }]) }));
    const asked: string[] = [];
    await page.route("**/api/trip-bookings/busy-vehicles?*", (r) => {
      asked.push(new URL(r.request().url()).search);
      return r.fulfill({ json: successfulJson({ busy: [{ vehicle_id: 6, trip: { id: 8, from_location: "Kukatpally", to_location: "Shamshabad", start_date: "2026-06-20", end_date: null } }] }) });
    });
    const sent: unknown[] = [];
    await page.route(/\/api\/trip-bookings$/, (r) => {
      if (r.request().method() !== "PUT") return r.fallback();
      sent.push(r.request().postDataJSON());
      return r.fulfill({ json: successfulJson({ booking: { id: 2 } }) });
    });
    await page.reload();

    await page.getByRole("button", { name: /^A to B, Ali/ }).click();
    await page.getByRole("dialog", { name: "Trip" }).getByRole("button", { name: "Assign a vehicle" }).click();
    const sheet = page.getByRole("dialog", { name: "Choose a vehicle" });
    await expect(sheet.getByRole("radio")).toHaveCount(2);
    await expect(sheet.getByTestId("assign-vehicle-6")).toContainText("On a trip Sat 20 Jun: Kukatpally → Shamshabad");
    await expect(sheet.getByTestId("assign-vehicle-save")).toBeDisabled();
    await sheet.getByTestId("assign-vehicle-5").click();
    await sheet.getByTestId("assign-vehicle-save").click();
    await expect(sheet).toBeHidden();
    await expect(page.getByText("Vehicle assigned")).toBeVisible();
    expect(sent).toEqual([{ id: 2, vehicle_id: 5 }]);
    expect(new Set(asked)).toEqual(new Set(["?start_date=2026-06-20&except_id=2"]));
  });

  test("a trip that has ended does not say to assign before it", async ({ page }) => {
    await openTrips(page);
    await page.clock.setFixedTime(new Date("2026-06-25T06:00:00Z"));
    await page.reload();
    await page.getByRole("button", { name: /^A to B, Ali/ }).click();
    const trip = page.getByRole("dialog", { name: "Trip" });
    await expect(trip).toContainText("None was recorded");
    await expect(trip).not.toContainText("before the trip");
  });

  test("the empty password box does not look filled in", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator("#password")).toHaveAttribute("placeholder", "Your password");
  });
});

test("desktop: closing a trip starts empty too, with the same one tap", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openTrips(page);
  await page.getByRole("button", { name: "Close trip" }).first().click();
  const form = page.getByRole("dialog", { name: "Close this trip" });
  await expect(form.getByLabel(/Balance received now/)).toHaveValue("");
  await form.getByTestId("trip-received-in-full").click();
  await expect(form.getByLabel(/Balance received now/)).toHaveValue("12,09,567.5");
});
