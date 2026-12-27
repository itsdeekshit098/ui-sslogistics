import { expect, test, type Page } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

const json = (data: unknown) => ({ contentType: "application/json", body: JSON.stringify(successfulJson(data)) });
const person = (id: string, displayName: string, extra: object = {}) => ({
  id,
  email: `${id}@example.test`,
  displayName,
  role: "staff",
  lastSignInAt: null,
  createdAt: "2026-01-01T00:00:00Z",
  isBanned: false,
  bannedUntil: null,
  sessions: [{ id: `${id}-1`, device: "Safari", ip: "203.0.113.4", createdAt: "2026-01-01T00:00:00Z", lastActiveAt: "2026-01-01T00:00:00Z" }],
  ...extra,
});

/** Nothing is really changed: every write is caught and kept for the test to read. */
async function openSessions(page: Page) {
  const writes: { method: string; url: string; body: unknown }[] = [];
  const searches: string[] = [];
  await installSmokeMocks(page);
  await page.route(/\/api\/admin\/sessions/, (route) => {
    const request = route.request();
    if (request.method() !== "GET") {
      writes.push({ method: request.method(), url: request.url(), body: request.postDataJSON() });
      return route.fulfill(json(null));
    }
    searches.push(new URL(request.url()).searchParams.get("search") ?? "");
    const users = [person("asha", "Asha Rao"), person("binu", "Binu Das", { isBanned: true, sessions: [] })];
    return route.fulfill(json({ users, total: 2, page: 1, perPage: 20, currentSessionId: null }));
  });
  await page.goto("/admin/sessions");
  await expect(page.getByText("Asha Rao", { exact: true })).toBeVisible();
  return { writes, searches };
}

test("a user is blocked only after the question is answered", async ({ page }) => {
  const { writes } = await openSessions(page);
  await page.getByTestId("sessions-more-asha").click();
  await page.getByRole("menuitem", { name: "Block this user" }).click();
  await page.getByRole("button", { name: "Do not block" }).click();
  expect(writes).toHaveLength(0);

  await page.getByTestId("sessions-more-asha").click();
  await page.getByRole("menuitem", { name: "Block this user" }).click();
  await page.getByRole("button", { name: "Block user" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(writes).toEqual([expect.objectContaining({ method: "PUT", body: { userId: "asha", action: "ban" } })]);
});

test("a short password is refused before it is sent", async ({ page }) => {
  const { writes } = await openSessions(page);
  await page.getByTestId("sessions-more-asha").click();
  await page.getByRole("menuitem", { name: "Set a new password" }).click();
  await page.getByRole("textbox", { name: /New password/ }).fill("abc");
  await page.getByRole("button", { name: "Save password" }).click();
  await expect(page.getByText("Password must be at least 6 characters")).toBeVisible();
  expect(writes).toHaveLength(0);
});

test("devices open from the count, and searching asks the server", async ({ page }) => {
  const { searches } = await openSessions(page);
  await page.getByRole("button", { name: /1 device, Asha Rao/ }).click();
  await expect(page.getByRole("dialog", { name: /Where Asha Rao is signed in/ })).toContainText("203.0.113.4");
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).first().click();
  await page.getByTestId("sessions-search").fill("asha");
  await expect.poll(() => searches.at(-1)).toBe("asha");
});

test("maintenance is not turned on until the pop-up is answered, and a refusal stays on screen", async ({ page }) => {
  const writes: unknown[] = [];
  await installSmokeMocks(page);
  await page.route("**/api/admin/settings/maintenance", (route) => {
    if (route.request().method() === "GET") return route.fulfill(json({ maintenanceMode: false, message: null }));
    writes.push(route.request().postDataJSON());
    return route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ success: false, error: "It could not be saved." }) });
  });
  await page.goto("/admin/settings");
  await page.getByTestId("maintenance-turn-on").click();
  const dialog = page.getByRole("dialog", { name: "Stop everyone from using the app?" });
  await dialog.getByRole("button", { name: "Keep the app on" }).click();
  expect(writes).toHaveLength(0);

  await page.getByTestId("maintenance-turn-on").click();
  await page.getByTestId("maintenance-toggle-on").click();
  await expect(dialog.getByText("It could not be saved.")).toBeVisible();
  expect(writes).toEqual([{ maintenanceMode: true, message: null }]);
  await expect(page.getByTestId("maintenance-status-banner")).toHaveText("Off");
});
