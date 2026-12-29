import { devices, expect, test } from "@playwright/test";
import { installFullApp } from "../../fixtures/fullApp.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

// The phone's Notifications page, its settings, and the banner while the
// website is open. What an alert says and when it is sent is tested without a
// browser: test/scripts/morningAlerts.test.ts and test/public/sw.test.ts.
test.use({ viewport: devices["Pixel 7"].viewport, isMobile: true, hasTouch: true });

test("Mark paid opens the payment form and records nothing by itself", async ({ page }) => {
  const api = await installFullApp(page, "admin");
  await page.goto("/admin/notifications");
  await page.getByTestId("attention-late").getByRole("link", { name: "Mark paid" }).tap();
  await expect(page.getByRole("dialog", { name: "Record EMI payment" })).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/loans\/1$/);
  expect(api.writes.filter((w) => w.url().includes("/loans/"))).toEqual([]);
});

test("Renew opens that paper's upload, the row the paper itself", async ({ page }) => {
  await installFullApp(page, "staff");
  await page.goto("/admin/notifications");
  await page.getByTestId("attention-late").getByRole("link", { name: "Renew" }).nth(1).tap();
  await expect(page.getByRole("dialog", { name: /New insurance/ })).toBeVisible();
  await page.goto("/admin/vehicles/1?paper=insurance");
  await expect(page.getByRole("dialog", { name: "Insurance" })).toBeVisible();
});

test("five rows first, the rest under See all, and reading does not remove a late one", async ({ page }) => {
  const api = await installFullApp(page, "admin");
  await page.goto("/admin/notifications");
  const late = page.getByTestId("attention-late");
  await expect(late.getByTestId(/^attention-(emi|paper)-/)).toHaveCount(5);
  await late.getByRole("button", { name: "See all 6" }).tap();
  await expect(late.getByTestId(/^attention-(emi|paper)-/)).toHaveCount(6);
  await page.getByTestId("notifications-read-all").tap();
  await expect(late.getByTestId(/^attention-(emi|paper)-/)).toHaveCount(6);
  await expect.poll(() => api.writes.filter((w) => w.url().endsWith("/mark-all-read")).length).toBeGreaterThan(0);
});

test("never says all is well when what is late did not load", async ({ page }) => {
  await installFullApp(page, "staff");
  await page.route("**/api/notifications/attention", (route) => route.fulfill({ status: 500, json: { success: false, error: "x" } }));
  await page.goto("/admin/notifications");
  await expect(page.getByTestId("attention-failed")).toBeVisible();
  await expect(page.getByTestId("notifications-earlier")).toBeVisible();
  await expect(page.getByTestId("notifications-caught-up")).toHaveCount(0);
});

test("a driver has no settings and no alerts to choose", async ({ page }) => {
  await installFullApp(page, "driver", "empty");
  await page.goto("/admin/notifications");
  await expect(page.getByText("Messages for you show here.")).toBeVisible();
  await expect(page.getByTestId("notifications-settings")).toHaveCount(0);
});

test("the settings open from the page and a choice that is not saved goes back", async ({ page }) => {
  await installFullApp(page, "staff");
  await page.goto("/admin/notifications");
  await page.getByTestId("notifications-settings").tap();
  const others = page.getByRole("switch", { name: "What others did" });
  await others.tap();
  await expect(page.getByText("Not saved: this is a test.")).toBeVisible();
  await expect(others).not.toBeChecked();
});

test("a banner drops from the top while the website is open, and opens the thing", async ({ page }) => {
  await installFullApp(page, "admin");
  const row = { id: 50, type: "loan_emi_overdue", title: "EMI ₹41,300 is 1 day late", body: "Shriram Finance · TS 08 UA 7733", link_path: "/admin/loans/1", metadata: {}, read_at: null, created_at: new Date().toISOString() };
  let sent = false;
  await page.route("**/api/notifications/stream", (route) => {
    const body = sent ? "" : `event: notification\ndata: ${JSON.stringify(row)}\n\n`;
    sent = true;
    return route.fulfill({ status: 200, contentType: "text/event-stream", body });
  });
  await page.route("**/api/notifications/settings", (route) => route.fulfill({ json: successfulJson({ coming_up: true, others: false, show_amounts: true }) }));
  await page.goto("/admin/diesel-records");
  const banner = page.getByTestId("alert-banner");
  await expect(banner).toContainText("EMI ₹41,300 is 1 day late");
  await banner.tap();
  await expect(page).toHaveURL(/\/admin\/loans\/1$/);
  await expect(banner).toHaveCount(0);
});
