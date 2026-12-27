import { expect, test, type Page } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";

/**
 * The desktop's menu, top bar and Home, by role, and the pages that stand in
 * for a page someone can't have. Fully mocked.
 */
async function signInAs(page: Page, role: "superadmin" | "staff" | "driver") {
  await installSmokeMocks(page);
  await page.route("**/api/auth/session", (route) =>
    route.fulfill({ json: { success: true, data: { id: `mock-${role}`, email: `${role}@example.test`, role, displayName: "Mock User" } } }),
  );
}

test.use({ viewport: { width: 1280, height: 900 } });

test.describe("search", () => {
  test("/ opens it, a plate offers Vehicles first, and Enter opens that list searched", async ({ page }) => {
    await signInAs(page, "superadmin");
    await page.goto("/admin/drivers");
    await expect(page.getByTestId("header-search")).toBeVisible();
    await page.getByRole("heading", { name: "Drivers", exact: true }).click();
    await page.keyboard.press("/");
    await expect(page.getByTestId("header-search-input")).toBeFocused();
    await expect(page.getByTestId("header-search-input")).toHaveValue("");
    await page.keyboard.type("TS09");
    await expect(page.getByTestId("header-search-popup").getByRole("link").first()).toContainText("in Vehicles");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/admin\/vehicles\?search=TS09/);
  });

  test("/ typed in a field stays in the field", async ({ page }) => {
    await signInAs(page, "superadmin");
    await page.goto("/admin/drivers");
    const field = page.getByTestId("drivers-search-input");
    await field.fill("Ravi");
    await field.press("/");
    await expect(field).toHaveValue("Ravi/");
    await expect(page.getByTestId("header-search-popup")).toHaveCount(0);
  });

  test("searching the list already open searches it again; Escape gives focus back", async ({ page }) => {
    await signInAs(page, "superadmin");
    await page.goto("/admin/drivers");
    await page.getByTestId("header-search").click();
    await page.keyboard.type("Meena");
    await page.getByTestId("header-search-drivers").click();
    await expect(page.getByTestId("drivers-search-input")).toHaveValue("Meena");

    await page.getByTestId("header-search").click();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("header-search-popup")).toHaveCount(0);
    await expect(page.getByTestId("header-search")).toBeFocused();
  });
});

test("Add opens the form over the page, and only what the role may do", async ({ page }) => {
  await signInAs(page, "superadmin");
  await page.goto("/admin");
  await page.getByTestId("header-add").click();
  await expect(page.getByTestId("header-add-emi")).toBeVisible();
  await page.getByTestId("header-add-diesel").click();
  await expect(page).toHaveURL(/\/admin\/diesel-records/);
  await expect(page.getByRole("dialog")).toBeVisible();

  await page.unrouteAll({ behavior: "ignoreErrors" });
  await signInAs(page, "staff");
  await page.goto("/admin");
  await page.getByTestId("header-add").click();
  await expect(page.getByTestId("header-add-booking")).toBeVisible();
  for (const money of ["emi", "client", "advance"]) await expect(page.getByTestId(`header-add-${money}`)).toHaveCount(0);
});

test("the account menu says who it is, changes the theme, and asks before signing out", async ({ page }) => {
  await signInAs(page, "superadmin");
  await page.goto("/admin");
  await page.getByTestId("header-account").click();
  const menu = page.getByTestId("header-account-popup");
  await expect(menu).toContainText("superadmin@example.test · Super admin");
  await page.getByTestId("header-theme").click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByTestId("header-sign-out").click();
  await expect(page.getByRole("dialog").or(page.getByRole("alertdialog"))).toBeVisible();
  await expect(page).toHaveURL(/\/admin$/);
});

test.describe("Home", () => {
  test("shows an admin what waits, what to pay and the figures", async ({ page }) => {
    await signInAs(page, "superadmin");
    await page.goto("/admin");
    await expect(page.getByTestId("home-row-emis")).toContainText("State Bank of India, 44 days late");
    await expect(page.getByTestId("home-to-pay")).toContainText("Ramesh Gupta");
    await expect(page.getByTestId("home-money")).toContainText("₹5,06,751");
    await page.getByTestId("home-row-close").getByRole("link").first().click();
    await expect(page).toHaveURL(/\/admin\/trip-bookings\?tab=to_close/);
  });

  test("shows staff no money, in the page or the menu", async ({ page }) => {
    await signInAs(page, "staff");
    await page.route("**/api/home/details", (route) =>
      route.fulfill({ json: { success: true, data: { today: "2026-12-08", papers_ended: [], to_close: { customers: ["Anitha Rao"], to_collect: null }, vehicles: { maintenance: 1, idle: 1 }, repairs: { open: 0, oldest: null }, money: null } } }),
    );
    await page.goto("/admin");
    await expect(page.getByTestId("home-vehicles")).toBeVisible();
    await expect(page.getByTestId("home-money")).toHaveCount(0);
    await expect(page.getByTestId("home-to-pay")).toHaveCount(0);
    for (const hidden of ["loans", "clients", "salaries"]) await expect(page.getByTestId(`sidebar-nav-${hidden}`)).toHaveCount(0);
  });

  test("a driver has their own Home, with no search, Add or office figures", async ({ page }) => {
    await signInAs(page, "driver");
    let details = 0;
    await page.route("**/api/home/details", (route) => {
      details += 1;
      return route.fallback();
    });
    await page.goto("/admin");
    await expect(page.getByTestId("desktop-driver-home")).toBeVisible();
    await expect(page.getByTestId("header-search")).toHaveCount(0);
    await expect(page.getByTestId("header-add")).toHaveCount(0);
    expect(details).toBe(0);
  });

  test("says so when it did not load, and loads on Try again", async ({ page }) => {
    await signInAs(page, "superadmin");
    let down = true;
    await page.route("**/api/home/**", (route) => (down ? route.fulfill({ status: 500, json: { success: false, error: "No" } }) : route.fallback()));
    await page.goto("/admin");
    await expect(page.getByText("The list did not load").first()).toBeVisible();
    down = false;
    await page.getByRole("button", { name: "Try again" }).first().click();
    await expect(page.getByTestId("home-row-emis")).toBeVisible();
  });
});

test.describe("a page the role may not open", () => {
  test("desktop says why and offers Home", async ({ page }) => {
    await signInAs(page, "staff");
    await page.goto("/admin?denied=/admin/salaries");
    await expect(page.getByRole("heading", { name: "You can’t open this page" })).toBeVisible();
    await expect(page.getByText("Salaries are for admins only. Ask an admin if you need it.")).toBeVisible();
    await page.getByRole("link", { name: "Go home" }).click();
    await expect(page.getByTestId("desktop-home")).toBeVisible();
  });

  test("a phone goes on to Home as before, and a link can't fake it", async ({ page }) => {
    await signInAs(page, "superadmin");
    await page.goto("/admin?denied=/admin/salaries");
    await expect(page.getByTestId("desktop-home")).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await signInAs(page, "staff");
    await page.goto("/admin?denied=/admin/salaries");
    await expect(page.getByTestId("mobile-dashboard")).toBeVisible();
  });
});

test("signing in again goes back to the page the person was on", async ({ page }) => {
  await signInAs(page, "superadmin");
  let signedIn = false;
  await page.route("**/api/auth/session", (route) =>
    signedIn ? route.fallback() : route.fulfill({ status: 401, json: { success: false, error: "No session", code: "SESSION_INVALID" } }),
  );
  await page.route("**/api/auth/login", (route) => {
    signedIn = true;
    return route.fulfill({ json: { success: true, data: null } });
  });
  await page.goto("/login?reason=idle_timeout&next=%2Fadmin%2Fdrivers");
  await expect(page.getByText("You were signed out", { exact: true })).toBeVisible();
  await expect(page.getByText(/Nobody used this screen for 15 minutes/).filter({ visible: true })).toBeVisible();
  await page.getByLabel("Email").fill("mock@example.test");
  await page.getByLabel("Password", { exact: false }).first().fill("mock-only");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/drivers$/);
});
