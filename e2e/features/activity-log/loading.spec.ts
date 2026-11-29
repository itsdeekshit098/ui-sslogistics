import { expect, test, type Route } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

function entries(page: number, limit: number) {
  return Array.from({ length: limit }, (_, i) => {
    const id = (page - 1) * limit + i + 1;
    return {
      id,
      action: "UPDATE_DRIVER",
      user_id: "u",
      user_email: "a@b.test",
      user_display_name: "Ravi Kumar",
      table_name: "drivers",
      record_id: id,
      details: { name: `Driver ${id}` },
      created_at: "2026-06-15T09:00:00+05:30",
    };
  });
}

/** Answers at once until `hold` is set; then waits until it is released. */
async function mockLog(page: import("@playwright/test").Page) {
  let held: (() => void) | null = null;
  const state = { hold: false };
  await page.route("**/api/activity-log**", async (route: Route) => {
    const url = new URL(route.request().url());
    const p = Number(url.searchParams.get("page"));
    const limit = Number(url.searchParams.get("limit"));
    if (state.hold) await new Promise<void>((resolve) => (held = resolve));
    await route.fulfill({
      contentType: "application/json",
      body: JSON.stringify(successfulJson({ data: entries(p, limit), total: 100, page: p, limit, totalPages: 100 / limit })),
    });
  });
  return { state, release: () => held?.() };
}

test("another page shows the skeleton until it arrives", async ({ page }) => {
  await installSmokeMocks(page);
  const log = await mockLog(page);
  await page.goto("/admin/activity-log");
  await expect(page.getByTestId("activity-log-entry-1")).toBeVisible();

  log.state.hold = true;
  await page.getByRole("button", { name: "2", exact: true }).click();

  await expect(page.getByTestId("activity-log-skeleton")).toBeVisible();
  await expect(page.getByTestId("activity-log-entry-1")).toBeHidden();

  log.release();
  await expect(page.getByTestId("activity-log-entry-21")).toBeVisible();
  await expect(page.getByTestId("activity-log-skeleton")).toBeHidden();
});

test("Refresh keeps the rows, says it is refreshing, and can't be pressed twice", async ({ page }) => {
  await installSmokeMocks(page);
  const log = await mockLog(page);
  await page.goto("/admin/activity-log");
  await expect(page.getByTestId("activity-log-entry-1")).toBeVisible();

  log.state.hold = true;
  const refresh = page.getByTestId("app-admin-activity-log-button-2");
  await refresh.click();

  await expect(refresh).toBeDisabled();
  await expect(refresh).toContainText("Refreshing…");
  await expect(page.getByTestId("activity-log-entry-1")).toBeVisible();
  await expect(page.locator('[aria-busy="true"]').first()).toBeVisible();

  log.release();
  await expect(refresh).toBeEnabled();
  await expect(refresh).toContainText("Refresh");
});
