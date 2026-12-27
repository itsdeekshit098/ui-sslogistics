import { expect, test } from "@playwright/test";
import { SEEDED } from "../../fixtures/vehicles.fixtures";
import { openVehiclesPage } from "../../pages/vehiclesPage";
import { pickDate } from "../../support/pickDate";

/**
 * Vehicles: add / edit / delete, document upload + validity dates + preview +
 * delete, photos, and the two delete gates. Fully mocked (see
 * e2e/fixtures/vehicles.fixtures.ts) — the mock mirrors the rules of
 * src/app/api/vehicles/route.ts, so a UI regression and a server-rule
 * regression are caught by the route unit tests and this spec respectively.
 *
 * en-GB for date text the app formats itself.
 */
test.use({ locale: "en-GB" });

const PNG = { name: "doc.png", mimeType: "image/png", buffer: Buffer.from("png-bytes") };

test.describe("Vehicles — add and edit (mocked API)", () => {
  test("add form validates, then saves a bus with its seat count", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openAddForm();

    // Empty submit shows every required field.
    await vehicles.saveAddForm();
    await expect(page.getByText("Choose whose vehicle it is")).toBeVisible();
    await expect(page.getByText("Choose the owner")).toBeVisible();
    await expect(page.getByText("Enter the vehicle number")).toBeVisible();
    await expect(page.getByText("Choose the type")).toBeVisible();

    // A bus brings a required seat count.
    await vehicles.fillAddForm({ number: "MK09NEW0001", type: "Bus" });
    await vehicles.saveAddForm();
    await expect(page.getByText("Enter the number of seats")).toBeVisible();
    expect(mocks.payloads.some((p) => p.method === "POST" && p.url === "/api/vehicles")).toBe(false);

    await page.getByTestId("components-createVehicleModal-createVehicleModal-input-seating-capacity").fill("40");
    await vehicles.saveAddForm();

    await expect(page.getByRole("heading", { name: "Add a vehicle" })).toBeHidden();
    await expect(vehicles.row("MK09NEW0001")).toBeVisible();
    await expect(vehicles.row("MK09NEW0001")).toContainText("40 seats");

    const created = mocks.payloads.find((p) => p.method === "POST" && p.url === "/api/vehicles");
    expect(created?.body).toMatchObject({
      vehicle_number: "MK09NEW0001",
      vehicle_type: "BUS",
      owner_name: "Mock Owner",
    });
  });

  test("a duplicate vehicle number is refused with a clear message", async ({ page }) => {
    const { vehicles } = await openVehiclesPage(page);
    await vehicles.openAddForm();
    await vehicles.fillAddForm({ number: SEEDED.deletable.number, type: "Car", seats: "5" });
    await vehicles.saveAddForm();

    await expect(page.getByText("A vehicle with this number already exists")).toBeVisible();
    // The form stays open so the number can be corrected.
    await expect(page.getByRole("heading", { name: "Add a vehicle" })).toBeVisible();
  });

  test("edit prefills the form and saves the change", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openEditForm(SEEDED.deletable.number);

    const model = vehicles.editField("input-model");
    await expect(model).toHaveValue("407");
    await model.fill("709");
    await vehicles.saveEditForm();

    await expect(page.getByRole("heading", { name: "Edit vehicle" })).toBeHidden();
    await expect(vehicles.row(SEEDED.deletable.number)).toContainText("709");
    expect(mocks.vehiclePuts().at(-1)).toMatchObject({ id: SEEDED.deletable.id, model: "709" });
  });
});

test.describe("Vehicles — documents (mocked API)", () => {
  test("every paper takes a file, shows it and can be deleted", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);

    const papers = Object.keys(PAPER_KEYS);
    for (const name of papers) {
      await vehicles.openPaper(name);
      await vehicles.uploadDocument(PNG);
      await expect(page.getByTestId("document-view")).toBeVisible();
      await vehicles.paperDone();
    }
    expect(mocks.documentUploads()).toBe(papers.length);

    // The file opens, streamed through the app's own route.
    await vehicles.openPaper("Registration (RC)");
    await page.getByTestId("document-view").click();
    const preview = page.getByRole("dialog").filter({ hasText: "Download" });
    await expect(preview.locator("img")).toBeVisible();
    await expect.poll(() => preview.locator("img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    await preview.locator("button:not(:has-text('Download'))").click();
    await expect(preview).toBeHidden();
    await vehicles.paperDone();

    for (const name of papers) {
      await vehicles.openPaper(name);
      await vehicles.deleteDocument();
      await expect(page.getByTestId("document-view")).toHaveCount(0);
      await vehicles.paperDone();
      expect(mocks.vehicles.get(SEEDED.deletable.id)?.[PAPER_KEYS[name]]).toBeNull();
    }
  });

  test("a file type the server refuses shows its message and adds nothing", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);
    await vehicles.openPaper("Permit");
    await vehicles.uploadDocument({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hi") });

    await expect(page.getByText(/Invalid file type/)).toBeVisible();
    await expect(page.getByTestId("document-view")).toHaveCount(0);
    expect(mocks.vehicles.get(SEEDED.deletable.id)?.permit_url).toBeNull();
  });

  test("a PDF over 4 MB is stopped in the browser before any upload", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);
    await vehicles.openPaper("Road tax");
    await vehicles.uploadDocument({ name: "huge.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(5 * 1024 * 1024) });

    await expect(page.getByText("“huge.pdf” is 5.0 MB. A PDF can be up to 4 MB.")).toBeVisible();
    expect(mocks.documentUploads()).toBe(0);
  });

  for (const [name, key] of [["Fitness (FC)", "fc"], ["Permit", "permit"], ["Pollution (PUC)", "pollution"], ["Road tax", "tax"]] as const) {
    test(`${name} takes dates once its file is there, and loses them with it`, async ({ page }) => {
      const { vehicles, mocks } = await openVehiclesPage(page);
      await vehicles.openDocuments(SEEDED.deletable.id);
      await vehicles.openPaper(name);
      const [start, end] = [vehicles.dateInputs().nth(0), vehicles.dateInputs().nth(1)];
      await expect(start).toBeDisabled();

      await vehicles.uploadDocument(PNG);
      await expect(start).toBeEnabled();
      await pickDate(page, start, "2025-11-16");
      await pickDate(page, end, "2026-11-15");
      await expect.poll(() => mocks.vehicles.get(SEEDED.deletable.id)?.[`${key}_start_date`]).toBe("2025-11-16");
      await expect.poll(() => mocks.vehicles.get(SEEDED.deletable.id)?.[`${key}_end_date`]).toBe("2026-11-15");
      await expect(end).toHaveText("15 Nov 2026");

      await vehicles.deleteDocument();
      await expect(end).toHaveText("Choose a date");
      expect(mocks.vehicles.get(SEEDED.deletable.id)?.[`${key}_end_date`]).toBeNull();
    });
  }

  test("the RC has no dates", async ({ page }) => {
    const { vehicles } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);
    await vehicles.openPaper("Registration (RC)");
    await expect(vehicles.dateInputs()).toHaveCount(0);
  });

  test("an end date before the start date is refused and the field goes back", async ({ page }) => {
    const { vehicles } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);
    await vehicles.openPaper("Insurance");
    await vehicles.uploadDocument(PNG);

    const [start, end] = [vehicles.dateInputs().nth(0), vehicles.dateInputs().nth(1)];
    await pickDate(page, start, "2026-03-10");
    await expect(start).toHaveText("10 Mar 2026");
    await pickDate(page, end, "2026-01-01");

    await expect(page.getByText("Insurance end date must be on or after the start date")).toBeVisible();
    await expect(end).toHaveText("Choose a date");
  });

  test("clearing a date in the calendar removes it", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);
    await vehicles.openPaper("Insurance");
    await vehicles.uploadDocument(PNG);

    const start = vehicles.dateInputs().nth(0);
    await pickDate(page, start, "2026-03-10");
    await expect.poll(() => mocks.vehicles.get(SEEDED.deletable.id)?.insurance_start_date).toBe("2026-03-10");

    await start.click();
    await page.getByRole("button", { name: "Clear", exact: true }).click();
    await expect(start).toHaveText("Choose a date");
    await expect.poll(() => mocks.vehicles.get(SEEDED.deletable.id)?.insurance_start_date).toBeNull();
  });

  test("a paper reopened with dates saved still loses them when it is deleted", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);
    await vehicles.openPaper("Fitness (FC)");
    await vehicles.uploadDocument(PNG);
    const soon = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);
    await pickDate(page, vehicles.dateInputs().nth(1), soon);
    await expect.poll(() => mocks.vehicles.get(SEEDED.deletable.id)?.fc_end_date).toBe(soon);

    // Close everything, so the dialog starts from a vehicle that already carries the date.
    await vehicles.paperDone();
    await vehicles.dialog.getByRole("button", { name: "Done" }).click();
    // It is the only paper to renew, so Renew opens it straight away.
    await page.getByTestId(`desktop-doc-btn-${SEEDED.deletable.id}`).click();
    await expect(page.getByRole("heading", { name: "Renew FC paper" })).toBeVisible();
    await expect(vehicles.dateInputs().nth(1)).not.toHaveText("Choose a date");

    await vehicles.deleteDocument();
    await expect(vehicles.dateInputs().nth(1)).toHaveText("Choose a date");
    expect(mocks.vehicles.get(SEEDED.deletable.id)?.fc_end_date).toBeNull();
  });
});

test.describe("Vehicles — photos (mocked API)", () => {
  test("upload shows the photos, viewer opens, delete removes one", async ({ page }) => {
    const { vehicles } = await openVehiclesPage(page);
    await vehicles.openPhotos(SEEDED.deletable.id);

    const gallery = page.getByRole("dialog").filter({ hasText: "Photos · " });
    await gallery.getByLabel("Add a photo: Front").setInputFiles({ name: "a.png", mimeType: "image/png", buffer: Buffer.from("a") });
    await expect(gallery.locator("img")).toHaveCount(1);
    await gallery.getByLabel("Add a photo: Back").setInputFiles({ name: "b.png", mimeType: "image/png", buffer: Buffer.from("b") });
    await expect(gallery.locator("img")).toHaveCount(2);

    // Delete one (the icon shows on hover on desktop).
    const photo = gallery.locator("img").first();
    await photo.hover();
    await gallery.getByRole("button", { name: "Delete" }).first().click({ force: true });
    await page
      .getByRole("dialog")
      .filter({ hasText: "Delete this file?" })
      .getByRole("button", { name: "Delete file", exact: true })
      .click();
    await expect(gallery.locator("img")).toHaveCount(1);
  });
});

test.describe("Vehicles — delete (mocked API)", () => {
  async function tryDelete(page: import("@playwright/test").Page, number: string) {
    const { vehicles } = await openVehiclesPage(page);
    await vehicles.rowAction(number, "Delete vehicle");
    await expect(page.getByRole("heading", { name: "Delete this vehicle?" })).toBeVisible();
    await page.getByTestId("vehicles-delete-confirm-btn").click();
    return vehicles;
  }

  test("a vehicle with nothing attached and the delete unlock is removed", async ({ page }) => {
    const vehicles = await tryDelete(page, SEEDED.deletable.number);
    await expect(vehicles.row(SEEDED.deletable.number)).toHaveCount(0);
  });

  test("a vehicle that still has records says what is attached and stays", async ({ page }) => {
    const vehicles = await tryDelete(page, SEEDED.linked.number);
    await expect(page.getByText(/still has 1 diesel record and 1 trip booking/)).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Close" }).last().click();
    await expect(vehicles.row(SEEDED.linked.number)).toBeVisible();
  });

  test("a vehicle that is not unlocked in the database explains why it can't be deleted", async ({ page }) => {
    const vehicles = await tryDelete(page, SEEDED.locked.number);
    await expect(page.getByText(/locked against permanent deletion/)).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Close" }).last().click();
    await expect(vehicles.row(SEEDED.locked.number)).toBeVisible();
  });
});

/** Each paper's name in the list, and its column. */
const PAPER_KEYS: Record<string, string> = {
  "Fitness (FC)": "fc_url",
  Insurance: "insurance_url",
  "Registration (RC)": "rc_url",
  Permit: "permit_url",
  "Pollution (PUC)": "pollution_url",
  "Road tax": "tax_url",
};
