import { test, expect, type Page } from "@playwright/test";
import { CLASH, installTripsMocks } from "../../fixtures/trips.fixtures";
import { pickDate, pickDays } from "../../support/pickDate";

const DRIVER_CLASH = { ...CLASH, id: 78, busy: "driver" as const, from_location: "Warangal", to_location: "Hyderabad", vehicles: { vehicle_number: "TS08UA7733" } };

/**
 * A vehicle or driver that already has a trip on those days: the server
 * refuses, the form shows the trip in the way, and the person picks another or
 * books it all the same. Fully mocked.
 */
async function fillBooking(page: Page, { driver = false } = {}) {
  await page.goto("/admin/trip-bookings?new=booking");
  const form = page.getByRole("dialog");
  await form.locator("#booking-customer-name").fill("Sri Lakshmi Travels");
  await form.locator("#booking-from-location").fill("Hyderabad");
  await form.locator("#booking-to-location").fill("Vijayawada");
  if (page.viewportSize()!.width < 768) await pickDays(page, form.locator("#booking-dates"), "2030-01-13");
  else await pickDate(page, form.locator("#booking-start-date"), "2030-01-13");
  await form.locator("#booking-vehicle-type").click();
  await page.getByRole("option", { name: "Truck", exact: true }).click();
  await form.locator("#booking-assigned-vehicle").click();
  await page.getByRole("option", { name: /TN-01-AB-1234/ }).click();
  if (driver) {
    await form.locator("#booking-driver").click();
    await page.getByRole("option", { name: /Ravi Teja/ }).click();
  }
  return form;
}

for (const [where, viewport, save] of [
  ["phone", { width: 390, height: 780 }, "Book trip"],
  ["desktop", { width: 1280, height: 800 }, "Save Booking"],
] as const) {
  test.describe(`Double booking on a ${where}`, () => {
    test.use({ viewport });

    test("shows the trip in the way, then books anyway", async ({ page }) => {
      const { payloads } = await installTripsMocks(page, { clashes: [CLASH] });
      await fillBooking(page);
      await page.getByRole("button", { name: save }).click();

      const clash = page.getByRole("dialog", { name: /is booked/ });
      await expect(clash.getByText("Kukatpally → Tirupati")).toBeVisible();
      await expect(clash.getByText("Sat 12 Jan to Mon 14 Jan")).toBeVisible();
      await expect(clash.getByText("Anitha Rao")).toBeVisible();
      await expect(clash.getByText("Driver Ravi Teja")).toBeVisible();

      await clash.getByRole("button", { name: "Book anyway" }).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      const saves = payloads.filter((p) => p.url === "/api/trip-bookings" && p.method === "POST").map((p) => p.body as Record<string, unknown>);
      expect(saves.map((b) => b.allow_double_booking)).toEqual([undefined, true]);
      expect(saves[1].seen_clashes).toEqual([{ id: 77, busy: "vehicle" }]);
    });

    test("a busy driver is asked about, and only the driver is cleared", async ({ page }) => {
      await installTripsMocks(page, { clashes: [DRIVER_CLASH] });
      const form = await fillBooking(page, { driver: true });
      await page.getByRole("button", { name: save }).click();

      const clash = page.getByRole("dialog", { name: "Ravi Teja is on another trip" });
      await expect(clash.getByText("Warangal → Hyderabad")).toBeVisible();
      await expect(clash.getByText("TS 08 UA 7733")).toBeVisible();
      await clash.getByRole("button", { name: "Choose another" }).click();

      await expect(form.locator("#booking-driver")).toBeFocused();
      await expect(form.locator("#booking-driver")).toHaveValue("");
      await expect(page.getByRole("option", { name: /Ravi Teja/ })).toBeVisible();
      await expect(form.locator("#booking-assigned-vehicle")).toHaveValue(/TN-01-AB-1234/);
    });

    test("both busy are asked about once, each with its own trip", async ({ page }) => {
      const { payloads } = await installTripsMocks(page, { clashes: [CLASH, DRIVER_CLASH] });
      const form = await fillBooking(page, { driver: true });
      await page.getByRole("button", { name: save }).click();

      const clash = page.getByRole("dialog", { name: "Vehicle and driver are busy" });
      await expect(clash.getByTestId("booking-clash-vehicle")).toContainText("Kukatpally → Tirupati");
      await expect(clash.getByTestId("booking-clash-driver")).toContainText("Warangal → Hyderabad");

      // × changes nothing.
      await clash.getByRole("button", { name: "Close" }).click();
      await expect(clash).toHaveCount(0);
      await expect(form.locator("#booking-driver")).toHaveValue(/Ravi Teja/);
      await expect(form.locator("#booking-assigned-vehicle")).toHaveValue(/TN-01-AB-1234/);

      await page.getByRole("button", { name: save }).click();
      await clash.getByRole("button", { name: "Book anyway" }).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      const last = payloads.filter((p) => p.url === "/api/trip-bookings" && p.method === "POST").at(-1)!.body as Record<string, unknown>;
      expect(last.seen_clashes).toEqual([{ id: 77, busy: "vehicle" }, { id: 78, busy: "driver" }]);
    });

    test("a trip booked while the question is open is asked about too", async ({ page }) => {
      const clashes = [CLASH];
      await installTripsMocks(page, { clashes });
      await fillBooking(page, { driver: true });
      await page.getByRole("button", { name: save }).click();
      await expect(page.getByRole("dialog", { name: /is booked/ })).toBeVisible();
      clashes.push(DRIVER_CLASH);
      await page.getByRole("button", { name: "Book anyway" }).click();
      await expect(page.getByRole("dialog", { name: "Vehicle and driver are busy" })).toBeVisible();
    });

    test("Choose another goes back to the vehicle picker with the rest kept", async ({ page }) => {
      const { payloads } = await installTripsMocks(page, { clashes: [CLASH] });
      const form = await fillBooking(page);
      await page.getByRole("button", { name: save }).click();
      await page.getByRole("button", { name: "Choose another" }).click();

      await expect(page.getByRole("dialog", { name: /is booked/ })).toHaveCount(0);
      const picker = form.locator("#booking-assigned-vehicle");
      await expect(picker).toBeFocused();
      await expect(picker).toHaveValue("");
      await expect(page.getByRole("option").first()).toBeVisible();
      await expect(form.locator("#booking-customer-name")).toHaveValue("Sri Lakshmi Travels");
      expect(payloads.filter((p) => p.url === "/api/trip-bookings" && p.method === "POST")).toHaveLength(1);
    });
  });
}
