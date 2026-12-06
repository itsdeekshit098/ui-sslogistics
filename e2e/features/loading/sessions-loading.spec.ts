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
      await expect(page.getByRole("heading", { name: "Session management" })).toBeVisible();
      for (const column of ["User", "Role", "Status", "Sessions", "Last sign in", "Actions"]) {
        await expect(page.getByRole("columnheader", { name: column, exact: true })).toBeVisible();
      }
      await expect(page.getByTestId("sessions-row-skeleton")).toHaveCount(6);
    } else {
      // A phone shows its two tiles with placeholders for the figures.
      await expect(page.getByText("Signed in now").filter({ visible: true })).toBeVisible();
      await expect(page.getByText("Banned").filter({ visible: true })).toBeVisible();
    }
  });
}
