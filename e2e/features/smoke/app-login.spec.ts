import { expect, test, type Page } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

/** A driver's app login from the Drivers page, and the page where they choose their own password. Fully mocked. */
async function driversPage(page: Page, role: "superadmin" | "staff" = "superadmin") {
  await installSmokeMocks(page);
  await page.route("**/api/auth/session", (route) =>
    route.fulfill({ json: successfulJson({ id: "m", email: "m@example.test", role, displayName: "Mock User" }) }),
  );
  let login: object | null = null;
  await page.route("**/api/drivers?**", (route) =>
    route.fulfill({
      json: successfulJson({
        data: [{ id: 1, name: "Ravi Kumar", phone: "9008000001", place: "Uppal", dl_number: "", is_active: true, created_at: "", has_login: !!login }],
        total: 1,
      }),
    }),
  );
  await page.route("**/api/drivers/1/login", (route) => {
    const method = route.request().method();
    if (method === "GET") return route.fulfill({ json: successfulJson({ login }) });
    login =
      method === "DELETE"
        ? null
        : { email: "ravi@example.test", last_sign_in_at: null, first_password: true, blocked: false };
    return route.fulfill({ json: successfulJson({ login, ...(login ? { password: "Kfm7-xq2p-9wtr" } : {}) }) });
  });
  await page.goto("/admin/drivers");
}

for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
  test(`an admin makes and removes a driver's login at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await driversPage(page);
    const open = async () => {
      if (viewport.width < 768) {
        await page.getByText("Ravi Kumar").filter({ visible: true }).first().click();
        await page.getByRole("dialog").getByText("App login", { exact: true }).click();
      } else {
        await page.getByTestId("drivers-more-1").click();
        await page.getByTestId("drivers-login-btn-1").click();
      }
    };
    await open();
    await page.getByRole("dialog").getByLabel(/Email/).fill("ravi@example.test");
    await page.getByTestId("app-login-create").click();
    await expect(page.getByTestId("app-login-password")).toHaveText("Kfm7-xq2p-9wtr");
    await page.getByTestId("app-login-done").click();
    await expect(page.getByTestId("app-login-password")).toHaveCount(0);

    await open();
    await expect(page.getByTestId("app-login-email")).toHaveText("ravi@example.test");
    await expect(page.getByText("Kfm7-xq2p-9wtr")).toHaveCount(0);
    await page.getByTestId("app-login-remove").click();
    await page.getByTestId("app-login-confirm").click();
    await expect(page.getByTestId("app-login-create")).toBeVisible();
  });
}

test("staff are not offered it", async ({ page }) => {
  await driversPage(page, "staff");
  await expect(page.getByText("Ravi Kumar").filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByTestId("drivers-login-btn-1")).toHaveCount(0);
});

test("choosing a password checks it, then saves it", async ({ page }) => {
  await installSmokeMocks(page);
  const sent: unknown[] = [];
  await page.route("**/api/auth/change-password", (route) => {
    sent.push(route.request().postDataJSON());
    return route.fulfill({ json: successfulJson({ changed: true }) });
  });
  await page.goto("/change-password");
  await page.waitForLoadState("networkidle");
  const save = page.getByRole("button", { name: "Save password" });
  await page.getByLabel("New password").fill("short");
  await save.click();
  await expect(page.getByText(/at least 8/i).first()).toBeVisible();
  await page.getByLabel("New password").fill("example-pass-1");
  await page.getByLabel("Type it again").fill("example-pass-2");
  await save.click();
  await expect(page.getByText("The two passwords are not the same")).toBeVisible();
  expect(sent).toEqual([]);
  await page.getByLabel("Type it again").fill("example-pass-1");
  await save.click();
  await page.waitForURL("**/admin");
  expect(sent).toEqual([{ password: "example-pass-1" }]);
});
