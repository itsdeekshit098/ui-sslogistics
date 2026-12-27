import { expect, test } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

const LONG_NOTE = `Replaced after the roadside check. ${"Details of the work done. ".repeat(10)}End.`;

const entry = {
  id: 1,
  action: "UPDATE_VEHICLE",
  user_id: "mock-user",
  user_email: "mock@example.test",
  user_display_name: "Mock Admin",
  table_name: "vehicles",
  record_id: 4,
  details: {
    vehicle_number: "KA01AB1234",
    changes: { company: "Tata", model: "407", colour: "White", year: 2020, notes: LONG_NOTE },
  },
  created_at: "2026-06-01T10:00:00Z",
};

for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
  test(`an entry opens to show every changed field at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await installSmokeMocks(page);
    await page.route("**/api/activity-log**", (route) =>
      route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(successfulJson({ data: [entry], total: 1, page: 1, limit: 10, totalPages: 1 })),
      }),
    );
    await page.goto("/admin/activity-log");

    const row = page.getByTestId("activity-log-entry-1");
    await expect(row).toContainText(/KA\s?01\s?AB\s?1234/);
    await expect(row.getByText(LONG_NOTE)).toBeHidden();

    await row.locator("summary").click();

    await expect(row.getByText("Notes", { exact: true })).toBeVisible();
    await expect(row.getByText(LONG_NOTE)).toBeVisible();
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(sideways).toBe(false);
  });
}
