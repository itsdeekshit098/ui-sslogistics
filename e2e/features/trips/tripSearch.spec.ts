import { expect, test } from "@playwright/test";
import { installTripsMocks } from "../../fixtures/trips.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

test("trips search as you type, and × brings the full list back", async ({ page }) => {
  await installTripsMocks(page);
  const searches: string[] = [];

  // Registered after the shared mocks, so it answers first.
  await page.route("**/api/trip-bookings**", async (route) => {
    searches.push(new URL(route.request().url()).searchParams.get("search") ?? "");
    await route.fulfill({ contentType: "application/json", body: JSON.stringify(successfulJson({ data: [], total: 0 })) });
  });

  await page.goto("/admin/trip-bookings");
  const box = page.getByTestId("trip-bookings-search-input");
  await box.pressSequentially("Ravi");

  // One request for the whole word, not one per letter.
  await expect.poll(() => searches.at(-1)).toBe("Ravi");
  expect(searches.filter((s) => s !== "")).toEqual(["Ravi"]);

  await box.locator("..").getByRole("button", { name: "Clear search" }).click();
  await expect(box).toHaveValue("");
  await expect.poll(() => searches.at(-1)).toBe("");
});
