import { expect, test, type Page } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

/**
 * Trips at 390px: a tapped tab is selected at once and shows loading cards
 * while its list loads — not the old tab's trips under a progress bar until
 * the answer arrives. Fully mocked; the Completed list answers slowly.
 */
test.use({ viewport: { width: 390, height: 844 }, locale: "en-GB" });

function trip(id: number, status: string, start: string) {
  return {
    id,
    status,
    start_date: start,
    end_date: start,
    customer_name: `Customer ${id}`,
    customer_phone: "9876543210",
    from_location: "Hyderabad",
    to_location: "Vijayawada",
    vehicle_type: "BUS",
    vehicle_id: null,
    quoted_amount: 20000,
    advance_amount: 5000,
    created_at: "2026-12-01T00:00:00Z",
  };
}

async function mockTrips(page: Page, release: Promise<void>) {
  await page.route("**/api/trip-bookings?*", async (route) => {
    if (route.request().method() !== "GET") return route.fallback();
    const completed = new URL(route.request().url()).searchParams.get("status") === "completed";
    if (completed) await release;
    const summary = { upcomingCount: 1, overdueCount: 0 };
    const data = completed ? [trip(2, "completed", "2026-11-20")] : [trip(1, "confirmed", "2026-12-20")];
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(successfulJson({ data, total: 1, summary })),
    });
  });
}

test("a tapped tab opens at once with loading cards, then its trips", async ({ page }) => {
  await installSmokeMocks(page);
  let answer: () => void = () => {};
  await mockTrips(page, new Promise<void>((resolve) => (answer = resolve)));

  await page.goto("/admin/trip-bookings");
  await expect(page.getByText("Customer 1")).toBeVisible();

  await page.getByRole("tab", { name: /Completed/ }).click();
  await expect(page.getByRole("tab", { name: /Completed/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByLabel("Loading trips")).toBeVisible();
  await expect(page.getByText("Customer 1")).toHaveCount(0);
  await expect(page.getByLabel("Refreshing trips")).toHaveCount(0);

  answer();
  await expect(page.getByText("Customer 2")).toBeVisible();
  await expect(page.getByLabel("Loading trips")).toHaveCount(0);
});
