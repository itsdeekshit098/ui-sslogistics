import { expect, test } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";

/** While users load, the heading and column headings are real; only the data waits. */
for (const [screen, viewport] of [
  ["desktop", { width: 1280, height: 800 }],
  ["phone", { width: 390, height: 844 }],
] as const) {
  test(`sessions keeps its headings while loading on ${screen}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await installSmokeMocks(page);
    await page.route(/\/api\/admin\/sessions/, () => {});

    await page.goto("/admin/sessions");

    if (screen === "desktop") {
      await expect(page.getByRole("heading", { name: "Sessions" })).toBeVisible();
      for (const column of ["Person", "Role", "Last signed in", "Signed in on"]) {
        await expect(page.getByRole("columnheader", { name: column, exact: true })).toBeVisible();
      }
      await expect(page.locator('[data-ui="skeleton"]').filter({ visible: true }).first()).toBeVisible();
    } else {
      // A phone keeps its note and hint, with placeholder rows where the people go.
      await expect(page.getByText(/Admins can be signed in on 2 devices/)).toBeVisible();
      await expect(page.getByText(/Tap a person to sign them out/)).toBeVisible();
      await expect(page.locator('[data-ui="skeleton"]').filter({ visible: true }).first()).toBeVisible();
    }
  });
}
