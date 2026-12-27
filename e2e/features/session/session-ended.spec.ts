import { expect, test, type Route } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";

/**
 * A session that ends while a page is open (expired, or ended by a sign-in on
 * another device): the next API call answers 401 SESSION_INVALID, and the page
 * goes straight to sign-in with its message. On the way it shows one
 * "Signing you out" screen, never the page's own "Couldn't load" error or a
 * shell drawn for nobody. Fully mocked.
 */
const drivers = [
  { driver_id: 1, name: "Ravi Kumar", shifts: ["A", "B", "C"], status: null, shift_count: 3 },
  { driver_id: 2, name: "Meena Iyer", shifts: [], status: null, shift_count: 3 },
].map((d) => ({ ...d, is_active: true, pay_type: "MONTHLY", place: null, previous: null }));

const ended = (route: Route) =>
  route.fulfill({
    status: 401,
    contentType: "application/json",
    body: JSON.stringify({ success: false, error: "Unauthorized", code: "SESSION_INVALID" }),
  });

for (const [screen, viewport] of [
  ["desktop", { width: 1280, height: 800 }],
  ["phone", { width: 390, height: 844 }],
] as const) {
  test(`a session that ends mid-work goes smoothly to sign-in on ${screen}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await installSmokeMocks(page);
    let sessionOver = false;
    await page.route("**/api/**", async (route) => {
      const path = new URL(route.request().url()).pathname;
      if (sessionOver && path !== "/api/system/maintenance-stream") return ended(route);
      if (path !== "/api/driver-attendance") return route.fallback();
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: { date: "2026-12-05", today: "2026-12-05", editable: true, drivers } }),
      });
    });
    // Note anything the page draws on the way out that it shouldn't. The
    // record lives in the test, so it survives the move to /login.
    const seen = new Set<string>();
    await page.exposeFunction("__note", (what: string) => seen.add(what));
    await page.addInitScript(() => {
      const note = (window as unknown as { __note: (w: string) => void }).__note;
      new MutationObserver(() => {
        if (!location.pathname.startsWith("/admin")) return;
        const text = document.body?.innerText ?? "";
        if (/Couldn't load|Something went wrong/.test(text)) note("error");
        if (document.querySelector('[data-testid="admin-signing-out"]')) note("signing-out");
      }).observe(document, { subtree: true, childList: true, characterData: true });
    });

    await page.goto("/admin/attendance");
    await page.getByTestId("attendance-row-2").waitFor();

    sessionOver = true;
    await page.getByRole("button", { name: "Previous day" }).click();

    await page.waitForURL(/\/login\?reason=session_expired/);
    await expect(page.getByText(/Your session ended/).filter({ visible: true })).toBeVisible();
    // The page itself never drew an error; it went via the one sign-out screen.
    expect([...seen]).not.toContain("error");
    expect([...seen]).toContain("signing-out");
  });
}

/**
 * Not being able to ask is not being signed out: the network dropping, or the
 * server failing, as someone comes back to the tab must leave them where they
 * were.
 */
for (const [what, answer] of [
  ["the network drops", (route: Route) => route.abort("internetdisconnected")],
  ["the server errors", (route: Route) => route.fulfill({ status: 500, contentType: "application/json", body: "{}" })],
] as const) {
  test(`coming back to the tab when ${what} keeps the person signed in`, async ({ page }) => {
    await page.clock.install();
    await installSmokeMocks(page);
    await page.goto("/admin/loans");
    const heading = page.getByRole("heading", { name: "Loans", exact: true }).first();
    await expect(heading).toBeVisible();

    let asked = 0;
    await page.route("**/api/auth/session", (route) => {
      asked += 1;
      return answer(route);
    });
    await page.clock.fastForward(20_000); // past the 15-second limit on re-checks
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));

    await expect.poll(() => asked).toBeGreaterThan(0);
    await page.waitForTimeout(500);
    expect(new URL(page.url()).pathname).toBe("/admin/loans");
    await expect(heading).toBeVisible();
  });
}
