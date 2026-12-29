import { expect, test, type Page } from "@playwright/test";
import { installFullApp } from "../../fixtures/fullApp.fixtures";

/** A message about a field is under that field, and the field is marked, so nobody has to guess which one. */
const AMOUNT = "Enter an amount greater than zero";

async function open(page: Page, path: string, width: number, state: "full" | "failing" = "full") {
  await installFullApp(page, "superadmin", state);
  await page.setViewportSize({ width, height: 850 });
  await page.goto(path);
}

const FORMS = [
  { path: "/admin/clients/1", button: "Got payment", save: "Save", field: /Amount received/, message: AMOUNT },
  { path: "/admin/clients/1", button: "Add bill", save: "Save", field: /Bill amount/, message: AMOUNT },
  { path: "/admin/loans/1", button: "Record payment", save: "Record", field: /Amount/, message: AMOUNT },
];

for (const form of FORMS) {
  test(`${form.button} at ${form.path} marks the empty amount`, async ({ page }) => {
    await open(page, form.path, 390);
    await page.locator("main").getByRole("button", { name: form.button, exact: true }).first().click();
    const dialog = page.getByRole("dialog");
    const amount = dialog.getByLabel(form.field).first();
    await amount.fill("");
    await dialog.getByRole("button", { name: form.save, exact: true }).click();
    await expect(amount).toHaveAttribute("aria-invalid", "true");
    await expect(amount).toHaveAccessibleDescription(new RegExp(form.message));
    await expect(dialog.getByText(form.message)).toHaveCount(1);
    await amount.fill("5");
    await expect(dialog.getByText(form.message)).toHaveCount(0);
  });
}

test("Change rate marks the empty rate", async ({ page }) => {
  await open(page, "/admin/fundings/1", 390);
  await page.getByRole("button", { name: "Change rate" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Save Rate" }).click();
  await expect(dialog.getByLabel(/New Rate/)).toHaveAccessibleDescription("Enter the new rate");
});

test("a contact's badly written email is marked, and nothing is sent", async ({ page }) => {
  const api = await installFullApp(page, "superadmin");
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto("/admin/clients/1");
  await page.locator("main").getByText("Contacts", { exact: false }).first().click();
  await page.locator("main").getByRole("button", { name: /Add contact/i }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(/^Name/).fill("Ravi");
  await dialog.getByLabel("Email").fill("ravi@nowhere");
  await dialog.locator("[data-ui=modal-footer] button").last().click();
  await expect(dialog.getByLabel("Email")).toHaveAccessibleDescription("Enter a valid email address");
  expect(api.writes).toHaveLength(0);
});

test("on a phone, a link to one trip opens that trip", async ({ page }) => {
  await open(page, "/admin/trip-bookings?booking_id=1", 390);
  const sheet = page.getByRole("dialog");
  await expect(sheet).toContainText("Rajiv Gandhi International Airport");
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
});

test("a searched number plate keeps its spacing", async ({ page }) => {
  await open(page, "/admin/vehicles?search=ts09", 390);
  await expect(page.getByText("TS 09 UB 4521").first()).toBeVisible();
  await expect(page.locator("mark").first()).toHaveText("TS 09");
});

test("on a phone, a message moves off the choices of a sheet opened after it", async ({ page }) => {
  await open(page, "/admin/clients/1", 390);
  // The message box is there on every page; what matters is where it stands while a sheet is open.
  const box = page.locator('[data-ui="toast-viewport"]');
  const top = () => box.evaluate((el) => getComputedStyle(el).top);
  expect(await top()).not.toBe("0px");
  await page.getByRole("button", { name: "More actions" }).click();
  await expect(page.locator('[data-ui="bottom-sheet"]')).toBeVisible();
  expect(await top()).toBe("0px");
});

for (const [path, label, list] of [
  ["/admin/loans/1", "All loans", /\/admin\/loans$/],
  ["/admin/fundings/1", "Private loans", /\/admin\/loans\?tab=fundings$/],
  ["/admin/clients/1", "All clients", /\/admin\/clients$/],
  ["/admin/vehicles/1", "All vehicles", /\/admin\/vehicles$/],
] as const) {
  test(`${path} that does not load offers the way back to its list`, async ({ page }) => {
    await open(page, path, 390, "failing");
    await page.getByRole("button", { name: label }).click();
    await expect(page).toHaveURL(list);
  });
}

test("the month register says when marks are still waiting to be saved", async ({ page }) => {
  await open(page, "/admin/attendance", 390);
  await page.getByRole("button", { name: /^Full day/ }).first().click();
  await expect(page.getByTestId("attendance-save-bar")).toBeVisible();
  await page.getByRole("tab", { name: "Month" }).or(page.getByRole("radio", { name: "Month" })).first().click();
  await expect(page.getByText(/are not saved yet, so this month does not show them/)).toBeVisible();
});
