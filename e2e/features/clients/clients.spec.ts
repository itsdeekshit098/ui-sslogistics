import { expect, test } from "@playwright/test";
import { humanFill } from "../../support/human";
import { pickDate } from "../../support/pickDate";
import { apiFetch } from "../../support/apiFetch";
import { ClientsPage, assertApiCallsAreMocked, openClientsPage } from "../../pages/clientsPage";
import { CLIENT_ID, CLIENT_NAME, installClientsMocks } from "../../fixtures/clients.fixtures";

test.describe("New client — validation", () => {
  test("blocks submission with the company name empty", async ({ page }) => {
    await installClientsMocks(page);
    const clients = new ClientsPage(page);
    await clients.openNewClientModal();

    await page.getByTestId("client-form-save").click();
    await expect(page.getByRole("dialog").getByLabel(/^Name/)).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("dialog")).toBeVisible();
  });
});

test.describe("Client lifecycle", () => {
  test("bills, partially pays, reverses the bill, and re-settles to an advance", async ({
    page,
  }) => {
    const mocks = await installClientsMocks(page);
    await page.goto(`/admin/clients/${CLIENT_ID}`);

    await page.getByTestId("client-add-bill").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Add a bill" })).toBeVisible();
    await humanFill(dialog.getByLabel(/^Amount/), "25000");
    await pickDate(page, dialog.getByLabel(/^Bill date/), "2026-08-01");
    await dialog.getByTestId("ledger-entry-save").click();
    await expect(dialog).toBeHidden();
    const figures = page.getByTestId("client-figures");
    await expect(figures.getByText("₹25,000").first()).toBeVisible();

    await page.getByTestId("client-add-payment").click();
    await humanFill(dialog.getByLabel(/^Amount/), "10000");
    await pickDate(page, dialog.getByLabel(/^Received on/), "2026-08-10");
    // What they will owe is said before it is saved.
    await expect(dialog.getByText("₹15,000")).toBeVisible();
    await dialog.getByTestId("ledger-entry-save").click();
    await expect(dialog).toBeHidden();
    await expect(figures.getByText("₹15,000")).toBeVisible();

    // Undo the bill while a payment already sits against it — the real
    // arithmetic case, not just "undo the only entry".
    await page.getByRole("row", { name: /^1 Aug/ }).getByRole("button", { name: "Undo", exact: true }).click();
    await expect(dialog.getByText("Both entries stay on the statement")).toBeVisible();
    await dialog.getByRole("button", { name: "Undo bill" }).click();

    // Both the bill and its reversal net out and drop from the balance,
    // leaving the ₹10,000 payment as a pure advance.
    await expect(figures.getByText("Paid ahead")).toBeVisible();
    await expect(figures.getByText("₹10,000").first()).toBeVisible();
    assertApiCallsAreMocked(mocks);
  });

  test("on a phone: bills and payments from the action bar, and a tap on an entry reverses it", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await installClientsMocks(page);
    await page.goto(`/admin/clients/${CLIENT_ID}`);
    const panel = page.getByTestId("client-balance");
    const actions = page.getByTestId("client-actions");

    await actions.getByRole("button", { name: "Add bill" }).click();
    let sheet = page.getByRole("dialog");
    await humanFill(sheet.getByLabel("Bill amount"), "25000");
    await pickDate(page, sheet.getByLabel("Date", { exact: true }), "2026-08-01");
    await sheet.getByRole("button", { name: "Save" }).click();
    await expect(sheet).toBeHidden();
    await expect(panel.getByText("₹25,000").first()).toBeVisible();
    await expect(page.getByText("Owes money")).toBeVisible();

    await actions.getByRole("button", { name: "Got payment" }).click();
    sheet = page.getByRole("dialog");
    await humanFill(sheet.getByLabel("Amount received"), "10000");
    await pickDate(page, sheet.getByLabel("Date", { exact: true }), "2026-08-10");
    await sheet.getByRole("button", { name: "Save" }).click();
    await expect(sheet).toBeHidden();
    await expect(page.getByText("− ₹10,000")).toBeVisible();

    await page.locator("[data-testid^='client-entry-']", { hasText: "Bill" }).click();
    await page.getByRole("menuitem", { name: "Undo" }).click();
    await page.getByRole("dialog").getByRole("button", { name: /^Undo (bill|payment)$/ }).click();
    await expect(panel.getByText(/Advance/).first()).toBeVisible();
    await expect(panel.getByText("₹10,000").first()).toBeVisible();
  });

  test("adds a contact and a describe-by-type vehicle deployment", async ({ page }) => {
    const mocks = await installClientsMocks(page);
    await page.goto(`/admin/clients/${CLIENT_ID}`);
    await page.getByRole("tab", { name: "Contacts" }).click();

    const contactName = "Mock Contact";
    const dialog = page.getByRole("dialog");
    await page.getByRole("button", { name: "Add a contact" }).click();
    await humanFill(dialog.getByLabel(/^Name/), contactName);
    await dialog.getByTestId("contact-form-save").click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText(contactName, { exact: true })).toBeVisible();

    await page.getByRole("tab", { name: "Vehicles" }).click();
    await page.getByRole("button", { name: "Add a vehicle" }).click();
    await dialog.getByRole("radio", { name: "Any of a type" }).click();
    await dialog.getByLabel(/^Vehicle type|^Type/).first().click();
    await page.getByRole("option", { name: "Truck" }).click();
    await humanFill(dialog.getByLabel(/^How many/), "1");
    await dialog.getByLabel(/^Truck type|^Kind of truck/).first().click();
    await page.getByRole("option", { name: "Medium Commercial Vehicle (MCV)" }).click();
    await dialog.getByTestId("deployment-form-save").click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText("1 × Truck").first()).toBeVisible();
    assertApiCallsAreMocked(mocks);
  });

  test("a client with a statement can only be marked not active", async ({
    page,
  }) => {
    const mocks = await installClientsMocks(page);
    // A page.goto() first establishes the browser context apiFetch() needs
    // (see e2e/support/apiFetch.ts for why page.request can't be used here).
    await page.goto("/admin/clients");

    // Seed an outstanding bill directly via the mocked API, the same way the
    // original spec seeded it through the real backend.
    const createRes = await apiFetch(page, `/api/clients/${CLIENT_ID}/entries`, {
      method: "POST",
      data: { entry_type: "BILL", direction: "DEBIT", amount: 5000, entry_date: "2026-08-01" },
    });
    expect(createRes.ok).toBe(true);
    await humanFill(page.getByTestId("clients-search-input"), CLIENT_NAME);
    await page.getByRole("button", { name: `More actions for ${CLIENT_NAME}` }).click();
    await page.getByRole("menuitem", { name: "Delete client" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: `${CLIENT_NAME} cannot be deleted` })).toBeVisible();
    await expect(dialog.getByText("They still owe you ₹5,000.")).toBeVisible();
    await expect(dialog.getByTestId("client-delete-confirm")).toHaveCount(0);

    await dialog.getByTestId("client-delete-deactivate").click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("row", { name: new RegExp(CLIENT_NAME) }).getByText("Not active")).toBeVisible();
    // A client who is not active takes no new bill or payment.
    await expect(page.getByRole("button", { name: "Record payment" })).toHaveCount(0);
    assertApiCallsAreMocked(mocks);
  });
});

test.describe("Clients list, wide", () => {
  test("a client with nothing recorded is deleted", async ({ page }) => {
    await openClientsPage(page);
    await page.getByRole("button", { name: `More actions for ${CLIENT_NAME}` }).click();
    await page.getByRole("menuitem", { name: "Delete client" }).click();
    await page.getByTestId("client-delete-confirm").click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByText("No clients yet")).toBeVisible();
  });

  test("asks the server for the largest debt first, and filters after Show results", async ({ page }) => {
    const mocks = await openClientsPage(page);
    const asked = () => mocks.payloads.filter((p) => p.url.startsWith("/api/clients?")).map((p) => p.url);
    expect(asked().at(-1)).toContain("sort=owed");
    await page.getByRole("button", { name: "Filters" }).click();
    await page.getByRole("dialog").getByRole("radio", { name: "Settled" }).click();
    expect(asked().some((url) => url.includes("settled=true"))).toBe(false);
    await page.getByRole("button", { name: "Show results" }).click();
    await expect.poll(() => asked().at(-1)).toContain("settled=true");
  });

  test("a bill is added straight from the list", async ({ page }) => {
    await openClientsPage(page);
    await page.getByRole("button", { name: "Add a bill" }).click();
    const dialog = page.getByRole("dialog");
    await humanFill(dialog.getByLabel(/^Amount/), "1200.50");
    await dialog.getByTestId("ledger-entry-save").click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("row", { name: new RegExp(CLIENT_NAME) }).getByText("₹1,200.50")).toBeVisible();
  });
});

test.describe("Clients page smoke", () => {
  test("loads the clients list", async ({ page }) => {
    const mocks = await openClientsPage(page);
    await expect(page.getByRole("link", { name: CLIENT_NAME })).toBeVisible();
    assertApiCallsAreMocked(mocks);
  });
});
