import { expect, test } from "@playwright/test";
import { installTripsMocks, VEHICLE_ID, VEHICLE_TYPE } from "../../fixtures/trips.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

/** A completed trip opens the completion form from the list and saves back to its booking. */
for (const [screen, viewport] of [
  ["desktop", { width: 1280, height: 800 }],
  ["phone", { width: 390, height: 844 }],
] as const) {
  test(`an admin corrects a completed trip on ${screen}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await installTripsMocks(page);

    const booking = {
      id: 7,
      status: "completed",
      customer_name: "Ravi",
      customer_phone: null,
      from_location: "Hyderabad",
      to_location: "Vijayawada",
      start_date: "2026-07-01",
      end_date: null,
      vehicle_type: VEHICLE_TYPE,
      vehicle_id: VEHICLE_ID,
      driver_id: null,
      quoted_amount: null,
      advance_amount: 0,
      trip_type: "external_user",
      cost_items: [
        { label: "Diesel", amount: 400 },
        { label: "Driver", amount: 300 },
      ],
      total_cost: 700,
      amount_received: 1800,
      completed_at: "2026-07-02T00:00:00Z",
      notes: null,
    };
    let saved: Record<string, unknown> | undefined;

    // Registered after the shared mocks, so it answers first.
    await page.route("**/api/trip-bookings**", async (route) => {
      const request = route.request();
      if (request.method() === "PUT") saved = request.postDataJSON();
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(successfulJson(request.method() === "GET" ? { data: [booking], total: 1 } : { booking })),
      });
    });

    await page.goto("/admin/trip-bookings");
    if (screen === "phone") {
      // On a phone the trip opens in a sheet; its footer edits the costs and money.
      await page.getByTestId("trip-card-7").getByRole("button").first().click();
      await page.getByTestId("trip-sheet-edit-7").click();
    } else {
      await page.getByRole("tab", { name: /Completed/ }).click();
      await page.getByTestId("trip-bookings-more-7").click();
      await page.getByTestId("trip-bookings-edit-btn-7").click();
    }

    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText(screen === "phone" ? "Edit Completed Trip" : "Correct a completed trip")).toBeVisible();
    await dialog.getByLabel(screen === "phone" ? /Total Amount Received/ : /Received in total/).fill("2100");
    if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/edit-${screen}.png` });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await dialog.getByRole("button", { name: screen === "phone" ? "Update Trip" : "Save changes" }).click();

    await expect(dialog).toBeHidden();
    expect(saved).toMatchObject({
      id: 7,
      vehicle_id: VEHICLE_ID,
      trip_type: "external_user",
      amount_received: 2100,
      customer_phone: "",
      driver_id: null,
      end_date: null,
      cost_items: booking.cost_items,
    });
  });
}
