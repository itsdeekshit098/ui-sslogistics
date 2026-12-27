import { expect, test } from "@playwright/test";
import { installTripsMocks } from "../../fixtures/trips.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";
import { todayInIndia } from "../../../src/lib/dateOnly";

for (const [name, viewport] of [
  ["desktop", { width: 1280, height: 800 }],
  ["phone", { width: 390, height: 844 }],
] as const) {
  test(`the filter drawer date picker opens above the drawer and filters (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await installTripsMocks(page);
    const requested: (string | null)[] = [];

    // Registered after the shared mocks, so it answers first.
    await page.route("**/api/trip-bookings**", async (route) => {
      requested.push(new URL(route.request().url()).searchParams.get(name === "phone" ? "from_date" : "days_from"));
      await route.fulfill({ contentType: "application/json", body: JSON.stringify(successfulJson({ data: [], total: 0 })) });
    });

    await page.goto("/admin/trip-bookings");
    // A phone has the filters sheet; a desktop asks for two dates.
    if (name === "phone") await page.getByRole("button", { name: /filter/i }).first().click();
    else await page.getByTestId("trip-bookings-dates-btn").click();
    const drawer = page.getByRole("dialog", { name: name === "phone" ? "Filters" : "Trips between two dates" });
    const from = drawer.getByLabel(name === "phone" ? "From Date" : "From", { exact: true });

    // Escape closes only the calendar, not the drawer under it.
    await from.click();
    await expect(page.getByRole("button", { name: "Today" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Today" })).toBeHidden();
    await expect(drawer).toBeVisible();

    await from.click();
    // The whole calendar is on screen, header included, not squeezed under the field.
    await expect(page.getByRole("button", { name: "Previous month" })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: "Today" })).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: `${process.env.SHOTS ?? "test-results"}/filter-${name}.png` });
    await page.getByRole("button", { name: "Today" }).click();
    await drawer.getByRole("button", { name: /^(Show results|Apply Filters)$/ }).click();
    await expect.poll(() => requested.at(-1)).toBe(todayInIndia());
  });
}
