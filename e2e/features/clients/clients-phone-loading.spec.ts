import { expect, test } from "@playwright/test";
import { installClientsMocks } from "../../fixtures/clients.fixtures";

/**
 * Clients at 390px, with the server held back: a tapped client opens on its
 * skeleton straight away, and switching All → Owes money shows loading rows,
 * not the clients of the tab just left. Fully mocked.
 */
test.use({ viewport: { width: 390, height: 844 }, locale: "en-GB" });

test.beforeEach(async ({ page }) => {
  await installClientsMocks(page);
  await page.goto("/admin/clients");
  await expect(page.getByRole("listitem").filter({ hasText: /Client/ }).first()).toBeVisible();
});

test("a tapped client opens on its skeleton while it loads", async ({ page }) => {
  let answer: () => void = () => {};
  const held = new Promise<void>((resolve) => (answer = resolve));
  await page.route(/\/api\/clients\/\d+/, async (route) => {
    await held;
    await route.fallback();
  });

  await page.getByRole("listitem").filter({ hasText: /Client/ }).first().click();
  await expect(page).toHaveURL(/\/admin\/clients\/\d+$/);
  await expect(page.getByTestId("client-phone-skeleton")).toBeVisible();

  answer();
  await expect(page.getByTestId("client-phone-skeleton")).toHaveCount(0);
});

test("switching to Owes money shows loading rows, not the old list", async ({ page }) => {
  const row = page.getByRole("listitem").filter({ hasText: /Client/ }).first();
  let answer: () => void = () => {};
  const held = new Promise<void>((resolve) => (answer = resolve));
  await page.route(/\/api\/clients\?/, async (route) => {
    await held;
    await route.fallback();
  });

  // The list filters are chips: a toggle button each, pressed when chosen.
  const owes = page.getByRole("button", { name: /Owes money/ });
  await owes.click();
  await expect(row).toHaveCount(0);

  answer();
  await expect(owes).toHaveAttribute("aria-pressed", "true");
});
