import { expect, test } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";

/** Opening the portal on a weak signal: no answer is not the same as being signed out. Fully mocked. */
for (const [screen, viewport] of [
  ["desktop", { width: 1280, height: 800 }],
  ["phone", { width: 390, height: 844 }],
] as const) {
  test(`with no answer from the server the page waits, and opens on Try again, on ${screen}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await installSmokeMocks(page);
    let reachable = false;
    await page.route("**/api/auth/session", (route) => (reachable ? route.fallback() : route.abort()));
    await page.goto("/admin/drivers");

    const notice = page.getByTestId("cannot-reach");
    await expect(notice).toContainText("Can't reach SS Logistics", { timeout: 15_000 });
    expect(page.url()).toContain("/admin/drivers");

    reachable = true;
    await notice.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByTestId("admin-main")).toBeVisible();
    expect(page.url()).toContain("/admin/drivers");
  });
}

test("losing the internet says so until it is back", async ({ page, context }) => {
  await installSmokeMocks(page);
  await page.goto("/admin/drivers");
  await expect(page.getByTestId("admin-main")).toBeVisible();
  await context.setOffline(true);
  await expect(page.getByText("No internet", { exact: true })).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText("Back online")).toBeVisible();
  await expect(page.getByText("No internet", { exact: true })).toBeHidden();
});
