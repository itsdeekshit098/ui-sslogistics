import { test, expect } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";

/**
 * Phone chrome: Home's own header, the bottom bar, the Menu screen, the top
 * bar with the page's action and a detail page's back button — and none of it
 * on desktop. Fully mocked.
 */
test.describe("phone layout", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ page }) => {
    await installSmokeMocks(page);
  });

  test("Home shows the modules in sections and the bottom bar marks Home", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.getByTestId("mobile-dashboard")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Every day" })).toBeVisible();
    await expect(page.getByTestId("admin-mobile-topbar")).toHaveCount(0);
    await expect(page.getByTestId("bottom-nav-home")).toHaveAttribute("aria-current", "page");
  });

  test("the bottom bar moves between the everyday screens", async ({ page }) => {
    await page.goto("/admin");
    await page.getByTestId("bottom-nav-diesel").click();
    await expect(page).toHaveURL(/\/admin\/diesel-records$/);
    await expect(page.getByTestId("admin-mobile-topbar").getByRole("heading")).toHaveText("Diesel");
    await expect(page.getByTestId("bottom-nav-diesel")).toHaveAttribute("aria-current", "page");
  });

  test("Menu opens, lists the other modules and navigates", async ({ page }) => {
    await page.goto("/admin");
    await page.getByTestId("bottom-nav-menu").click();
    const menu = page.getByTestId("admin-mobile-menu");
    await expect(menu).toBeVisible();
    await expect(page.getByTestId("bottom-nav-menu")).toHaveAttribute("aria-current", "page");
    // The bottom bar's own screens are not repeated in Menu.
    await expect(menu.getByRole("link", { name: "Diesel" })).toHaveCount(0);

    await menu.getByRole("link", { name: "Loans" }).click();
    await expect(page).toHaveURL(/\/admin\/loans$/);
    await expect(menu).toBeHidden();
    await expect(page.getByTestId("admin-mobile-topbar").getByRole("heading")).toHaveText("Loans");
  });

  test("Escape and the Menu tab close Menu", async ({ page }) => {
    await page.goto("/admin/loans");
    await page.getByTestId("bottom-nav-menu").click();
    await expect(page.getByTestId("admin-mobile-menu")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("admin-mobile-menu")).toBeHidden();
    await page.getByTestId("bottom-nav-menu").click();
    await page.getByTestId("bottom-nav-menu").click();
    await expect(page.getByTestId("admin-mobile-menu")).toBeHidden();
  });

  test("Menu's theme choice switches to dark", async ({ page }) => {
    await page.goto("/admin");
    await page.getByTestId("bottom-nav-menu").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("Menu offers nothing to install in a browser that cannot install", async ({ page }) => {
    await page.goto("/admin");
    await page.getByTestId("bottom-nav-menu").click();
    await expect(page.getByTestId("admin-mobile-menu")).toBeVisible();
    await expect(page.getByTestId("install-app")).toHaveCount(0);
  });

  test("a Home tile opens its module", async ({ page }) => {
    await page.goto("/admin");
    await page.getByTestId("mobile-dashboard-module-loans").click();
    await expect(page).toHaveURL(/\/admin\/loans$/);
  });

  // The router keeps the old page until the new one's server response comes
  // back; holding that response shows what the phone draws in the meantime.
  async function holdPage(page: import("@playwright/test").Page, path: string) {
    let release!: () => void;
    const released = new Promise<void>((r) => (release = r));
    await page.route(
      (url) => url.pathname === path,
      async (route) => {
        await released;
        await route.continue();
      },
    );
    return release;
  }

  // While a tap is pending the layout's own skeleton is the visible one; the
  // route's loading.tsx may also have mounted by then, hidden under the old
  // page, so a bare test id can match two elements.
  function pendingSkeleton(page: import("@playwright/test").Page) {
    return page.locator("[data-pending-page]").getByTestId("phone-page-skeleton");
  }

  test("a tapped tab shows its name and a skeleton at once, not the old page", async ({ page }) => {
    await page.goto("/admin/trip-bookings");
    const bar = page.getByTestId("admin-mobile-topbar");
    await expect(bar.getByRole("heading")).toHaveText("Trips");
    const release = await holdPage(page, "/admin/diesel-records");

    await page.getByTestId("bottom-nav-diesel").click();
    await expect(pendingSkeleton(page)).toBeVisible();
    await expect(bar.getByRole("heading")).toHaveText("Diesel");
    await expect(page.getByTestId("bottom-nav-diesel")).toHaveAttribute("aria-current", "page");
    await expect(page.getByTestId("bottom-nav-trips")).not.toHaveAttribute("aria-current", "page");
    // Trips' own "New booking" is not left in the bar.
    await expect(bar.getByRole("button", { name: /New booking/ })).toBeHidden();

    release();
    await expect(page).toHaveURL(/\/admin\/diesel-records$/);
    await expect(page.getByTestId("phone-page-skeleton")).toHaveCount(0);
    await expect(bar.getByRole("heading")).toHaveText("Diesel");
  });

  test("a Menu item closes Menu and shows a skeleton while its page loads", async ({ page }) => {
    await page.goto("/admin/trip-bookings");
    const release = await holdPage(page, "/admin/loans");
    await page.getByTestId("bottom-nav-menu").click();
    await page.getByTestId("admin-mobile-menu").getByRole("link", { name: "Loans" }).click();

    await expect(page.getByTestId("admin-mobile-menu")).toBeHidden();
    await expect(pendingSkeleton(page)).toBeVisible();
    await expect(page.getByTestId("admin-mobile-topbar").getByRole("heading")).toHaveText("Loans");

    release();
    await expect(page).toHaveURL(/\/admin\/loans$/);
    await expect(page.getByTestId("phone-page-skeleton")).toHaveCount(0);
  });

  test("the page's main action sits in the top bar", async ({ page }) => {
    await page.goto("/admin/clients");
    const bar = page.getByTestId("admin-mobile-topbar");
    await expect(bar.getByRole("button", { name: "Add Client" })).toBeVisible();
  });
});

test("desktop has no phone chrome", async ({ page }) => {
  await installSmokeMocks(page);
  await page.goto("/admin");
  await expect(page.getByTestId("admin-dashboard-card-loans")).toBeVisible();
  await expect(page.getByTestId("mobile-dashboard")).toHaveCount(0);
  await expect(page.getByTestId("admin-mobile-topbar")).toHaveCount(0);
  await expect(page.getByTestId("admin-bottom-nav")).toHaveCount(0);
});

test.describe("home screen on an iPhone", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  });

  test.beforeEach(async ({ page }) => {
    await installSmokeMocks(page);
  });

  test("Menu explains Add to Home Screen, and the page names its manifest", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
    await page.getByTestId("bottom-nav-menu").click();
    const card = page.getByTestId("install-app");
    await expect(card).toBeVisible();
    await expect(card).toContainText("tap Share, then Add to Home Screen");
  });
});
