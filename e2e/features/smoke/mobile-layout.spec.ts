import { test, expect } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";

/**
 * Phone chrome: Home's own header, the bottom bar and its "+" sheet, the More screen, the top
 * bar with the page's action and a detail page's back button — and none of it
 * on desktop. Fully mocked.
 */
test.describe("phone layout", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ page }) => {
    await installSmokeMocks(page);
  });

  test("Home shows today's figures, what needs doing and the bottom bar marks Home", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.getByTestId("mobile-dashboard")).toBeVisible();
    await expect(page.getByTestId("home-today")).toContainText("4/8");
    await expect(page.getByTestId("home-needs-emis")).toContainText("1 EMI overdue");
    await expect(page.getByTestId("home-money")).toContainText("₹55,39,150");
    await expect(page.getByTestId("home-coming-up")).toContainText("Kukatpally → Tirupati");
    await expect(page.getByTestId("admin-mobile-topbar")).toHaveCount(0);
    await expect(page.getByTestId("bottom-nav-home")).toHaveAttribute("aria-current", "page");
  });

  test("opening the app shows the logo on navy, never an empty screen, until it knows who is signed in", async ({ page }) => {
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    await page.route("**/api/auth/session", async (route) => {
      await held;
      await route.fallback();
    });
    await page.goto("/admin");
    const boot = page.getByTestId("admin-boot");
    await expect(boot).toContainText("Loading");
    await expect(boot).toHaveCSS("background-color", "rgb(15, 23, 42)");
    await expect(boot).toHaveCSS("background-image", /launch\/logo\.webp/);
    expect((await page.request.get("/icons/launch/logo.webp")).ok()).toBe(true);
    await expect(page.locator('link[rel="apple-touch-startup-image"]')).not.toHaveCount(0);
    release();
    await expect(page.getByTestId("mobile-dashboard")).toBeVisible();
  });

  test("while the figures load, Home keeps its full shape with placeholders", async ({ page }) => {
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    await page.route("**/api/home/summary", async (route) => {
      await held;
      await route.fallback();
    });
    await page.goto("/admin");
    const today = page.getByTestId("home-today");
    for (const label of ["Trips", "Attendance", "Vehicles", "Papers"]) await expect(today).toContainText(label);
    await expect(page.getByTestId("home-needs-loading")).toBeVisible();
    await expect(page.getByTestId("home-money-loading")).toBeVisible();
    await expect(page.getByTestId("home-coming-up-loading")).toBeVisible();
    release();
    await expect(today).toContainText("4/8");
    await expect(page.getByTestId("home-needs-loading")).toHaveCount(0);
    await expect(page.getByTestId("home-needs-emis")).toContainText("1 EMI overdue");
  });

  test("the bottom bar moves between the everyday screens", async ({ page }) => {
    await page.goto("/admin");
    await page.getByTestId("bottom-nav-attendance").click();
    await expect(page).toHaveURL(/\/admin\/attendance$/);
    await expect(page.getByTestId("admin-mobile-topbar").getByRole("heading")).toHaveText("Attendance");
    await expect(page.getByTestId("bottom-nav-attendance")).toHaveAttribute("aria-current", "page");
    // Diesel moved into the "+" sheet.
    await expect(page.getByTestId("bottom-nav-diesel")).toHaveCount(0);
  });

  test("the + opens Add new, and a row opens that page's form", async ({ page }) => {
    await page.goto("/admin");
    await page.getByTestId("bottom-nav-create").click();
    const sheet = page.getByRole("dialog", { name: "Add new" });
    await expect(sheet).toBeVisible();
    await expect(page.getByTestId("bottom-nav-create")).toHaveAttribute("aria-expanded", "true");
    // The smoke user is an admin, so money rows are offered.
    await expect(sheet.getByTestId("create-sheet-emi")).toBeVisible();
    await sheet.getByTestId("create-sheet-diesel").click();
    await expect(page).toHaveURL(/\/admin\/diesel-records$/);
    await expect(sheet).toBeHidden();
    await expect(page.getByRole("dialog").first()).toBeVisible();
  });

  test("More opens, lists every module in groups and navigates", async ({ page }) => {
    await page.goto("/admin");
    await page.getByTestId("bottom-nav-menu").click();
    const menu = page.getByTestId("admin-mobile-menu");
    await expect(menu).toBeVisible();
    await expect(page.getByTestId("bottom-nav-menu")).toHaveAttribute("aria-current", "page");
    await expect(menu.getByRole("heading", { name: "More" })).toBeVisible();
    await expect(menu.getByRole("heading", { name: "Money" })).toBeVisible();
    await expect(menu.getByRole("link", { name: "Diesel" })).toBeVisible();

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

  test("Home's bell opens Notifications, and its search opens Search", async ({ page }) => {
    await page.goto("/admin");
    await page.getByTestId("mobile-dashboard").getByRole("button", { name: "Notifications" }).click();
    await expect(page).toHaveURL(/\/admin\/notifications$/);
    await expect(page.getByTestId("admin-mobile-topbar").getByRole("heading")).toHaveText("Notifications");
    await page.goto("/admin");
    await page.getByTestId("home-search").click();
    await expect(page).toHaveURL(/\/admin\/search$/);
    await page.getByTestId("search-input").fill("TS09");
    await page.getByTestId("search-scope-vehicles").click();
    await page.getByTestId("search-input").press("Enter");
    await expect(page).toHaveURL(/\/admin\/vehicles\?search=TS09$/);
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

  test("a Needs you button opens the module, and a quick action opens its form", async ({ page }) => {
    await page.goto("/admin");
    await page.getByTestId("home-needs-emis").getByRole("link", { name: "Pay" }).click();
    await expect(page).toHaveURL(/\/admin\/loans$/);
    // (The dev server's badge covers the Home tab's corner, so go by address.)
    await page.goto("/admin");
    await page.getByTestId("home-quick-diesel").click();
    await expect(page).toHaveURL(/\/admin\/diesel-records$/);
    await expect(page.getByRole("dialog").first()).toBeVisible();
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
    const release = await holdPage(page, "/admin/attendance");

    await page.getByTestId("bottom-nav-attendance").click();
    await expect(pendingSkeleton(page)).toBeVisible();
    await expect(bar.getByRole("heading")).toHaveText("Attendance");
    await expect(page.getByTestId("bottom-nav-attendance")).toHaveAttribute("aria-current", "page");
    await expect(page.getByTestId("bottom-nav-trips")).not.toHaveAttribute("aria-current", "page");
    // Trips' own "New booking" is not left in the bar.
    await expect(bar.getByRole("button", { name: /New booking/ })).toBeHidden();

    release();
    await expect(page).toHaveURL(/\/admin\/attendance$/);
    await expect(page.getByTestId("phone-page-skeleton")).toHaveCount(0);
    await expect(bar.getByRole("heading")).toHaveText("Attendance");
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
    await expect(bar.getByRole("button", { name: "Add", exact: true })).toBeVisible();
  });
});

test("desktop has no phone chrome", async ({ page }) => {
  await installSmokeMocks(page);
  await page.goto("/admin");
  await expect(page.getByTestId("desktop-home")).toBeVisible();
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
