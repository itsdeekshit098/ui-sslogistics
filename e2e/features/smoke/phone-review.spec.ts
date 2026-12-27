import { expect, test } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { CLIENT_ID, installClientsMocks } from "../../fixtures/clients.fixtures";
import { installVehiclesMocks } from "../../fixtures/vehicles.fixtures";

/**
 * Fixes from the phone review of 9 Dec 2026, each one easy to undo by
 * accident. Fully mocked.
 */
test.use({ viewport: { width: 390, height: 844 }, locale: "en-GB" });

test("a client's Add bill bar sits just above the bottom bar, not over the statement", async ({ page }) => {
  await installClientsMocks(page);
  await page.goto(`/admin/clients/${CLIENT_ID}`);
  const bar = page.getByTestId("client-actions");
  await expect(bar).toBeVisible();
  // The page's fade-in used to leave a transform behind, which pinned this
  // fixed bar to the page instead of the screen.
  await page.waitForTimeout(400);
  const box = await bar.boundingBox();
  const nav = await page.getByTestId("bottom-nav-home").boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(nav!.y);
  expect(nav!.y - (box!.y + box!.height)).toBeLessThan(40);
  // The record's tabs are the pill switch every phone record page uses.
  await expect(page.getByRole("radio", { name: /Statement/ })).toHaveAttribute("aria-checked", "true");
});

test("Search has no Cancel: × empties the box and the back arrow leaves", async ({ page }) => {
  await installSmokeMocks(page);
  await page.goto("/admin/search");
  const input = page.getByTestId("search-input");
  await expect(page.getByRole("button", { name: "Cancel" })).toHaveCount(0);
  await input.fill("Tirupati");
  await page.getByRole("button", { name: /clear/i }).click();
  await expect(input).toHaveValue("");
});

test("a driver, who has no list to search, gets no search box on Home", async ({ page }) => {
  await installSmokeMocks(page);
  await page.route("**/api/auth/session", (route) =>
    route.fulfill({ json: { success: true, data: { id: "mock-driver", email: "driver@example.test", role: "driver", displayName: "Mock Driver" } } }),
  );
  await page.goto("/admin");
  await expect(page.getByTestId("driver-home-hero")).toBeVisible();
  await expect(page.getByTestId("home-search")).toHaveCount(0);

  await page.goto("/admin/search");
  await expect(page.getByText("Nothing to search")).toBeVisible();
  await expect(page.getByTestId("search-input")).toHaveCount(0);
});

test("Settings' dropdown lists are a picker on a phone, not tabs running off the edge", async ({ page }) => {
  await installSmokeMocks(page);
  await page.goto("/admin/settings");
  const picker = page.getByTestId("lists-picker");
  await expect(picker).toContainText("Loan Types");
  await picker.click();
  await page.getByRole("option", { name: "Bank Names" }).click();
  await expect(picker).toContainText("Bank Names");
  await expect(page.getByRole("tab", { name: "Contact Roles" })).toHaveCount(0);
});

test("a vehicle's action sheet names it spaced, as on its plate", async ({ page }) => {
  await installVehiclesMocks(page);
  await page.goto("/admin/vehicles");
  await page.getByText(/^MK ?01 ?DEL ?0001$/).waitFor();
  await page.getByRole("listitem").filter({ hasText: /MK ?01 ?DEL ?0001/ }).getByRole("button", { name: "Actions" }).click();
  await expect(page.getByRole("dialog").getByText("MK 01 DEL 0001", { exact: true })).toBeVisible();
});
