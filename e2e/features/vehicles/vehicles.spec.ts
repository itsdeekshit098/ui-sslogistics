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
    await expect(page.getByText("Owner Type is required")).toBeVisible();
    await expect(page.getByText("Owner Name is required")).toBeVisible();
    await expect(page.getByText("Vehicle Number is required")).toBeVisible();
    await expect(page.getByText("Vehicle Type is required")).toBeVisible();

    // A bus brings a required seat count.
    await vehicles.fillAddForm({ number: "MK09NEW0001", type: "Bus" });
    await vehicles.saveAddForm();
    await expect(page.getByText(/seating capacity is required/i)).toBeVisible();
    expect(mocks.payloads.some((p) => p.method === "POST" && p.url === "/api/vehicles")).toBe(false);

    await page.getByTestId("components-createVehicleModal-createVehicleModal-input-seating-capacity").fill("40");
    await vehicles.saveAddForm();

    await expect(page.getByRole("heading", { name: "Add New Vehicle" })).toBeHidden();
    await expect(vehicles.row("MK09NEW0001")).toBeVisible();
    await expect(vehicles.row("MK09NEW0001")).toContainText("40-Seater");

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
    await expect(page.getByRole("heading", { name: "Add New Vehicle" })).toBeVisible();
  });

  test("edit prefills the form and saves the change", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openEditForm(SEEDED.deletable.number);

    const model = vehicles.editField("input-model");
    await expect(model).toHaveValue("407");
    await model.fill("709");
    await vehicles.saveEditForm();

    await expect(page.getByRole("heading", { name: "Edit Vehicle" })).toBeHidden();
    await expect(vehicles.row(SEEDED.deletable.number)).toContainText("709");
    expect(mocks.vehiclePuts().at(-1)).toMatchObject({ id: SEEDED.deletable.id, model: "709" });
  });
});

test.describe("Vehicles — documents (mocked API)", () => {
  test("every document slot accepts an upload, previews it and deletes it", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);

    const slots = [
      "Fitness Certificate (FC)",
      "Insurance",
      "Registration (RC)",
      "Permit",
      "Pollution (PUC)",
      "Road Tax",
    ];
    for (const label of slots) {
      await vehicles.uploadDocument(label, PNG);
      await expect(vehicles.docCard(label).getByRole("button", { name: "View" })).toBeVisible();
    }
    expect(mocks.documentUploads()).toBe(slots.length);

    // Preview opens and the image streams through the app's own route.
    await vehicles.docCard("Registration (RC)").getByRole("button", { name: "View" }).click();
    const preview = page.getByRole("dialog").filter({ hasText: "Download" });
    await expect(preview.locator("img")).toBeVisible();
    await expect.poll(() => preview.locator("img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    await preview.locator("button:not(:has-text('Download'))").click();
    await expect(preview).toBeHidden();

    for (const label of slots) {
      await vehicles.deleteDocument(label);
      await expect(vehicles.docCard(label).locator("input[type=file]")).toBeAttached();
    }
    for (const label of slots) {
      expect(mocks.vehicles.get(SEEDED.deletable.id)?.[docKey(label)]).toBeNull();
    }
  });

  test("a file type the server refuses shows its message and adds nothing", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);

    await vehicles.uploadDocument("Permit", { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hi") });

    await expect(page.getByText(/Invalid file type/)).toBeVisible();
    await expect(vehicles.docCard("Permit").locator("input[type=file]")).toBeAttached();
    expect(mocks.vehicles.get(SEEDED.deletable.id)?.permit_url).toBeNull();
  });

  test("a file over 10 MB is stopped in the browser before any upload", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);

    await vehicles.uploadDocument("Road Tax", {
      name: "huge.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.alloc(10 * 1024 * 1024 + 1),
    });

    await expect(page.getByText('"huge.pdf" exceeds the 10 MB limit')).toBeVisible();
    expect(mocks.documentUploads()).toBe(0);
  });

  test("validity dates need the document first, and picking one saves it", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);

    // No document yet → the date pickers are disabled.
    await expect(vehicles.dateInputs("Fitness Certificate (FC)").first()).toBeDisabled();

    await vehicles.uploadDocument("Fitness Certificate (FC)", PNG);
    const [start, end] = [
      vehicles.dateInputs("Fitness Certificate (FC)").nth(0),
      vehicles.dateInputs("Fitness Certificate (FC)").nth(1),
    ];
    await expect(start).toBeEnabled();

    await pickDate(page, start, "2025-11-16");
    await pickDate(page, end, "2026-11-15");

    await expect.poll(() => mocks.vehicles.get(SEEDED.deletable.id)?.fc_start_date).toBe("2025-11-16");
    await expect.poll(() => mocks.vehicles.get(SEEDED.deletable.id)?.fc_end_date).toBe("2026-11-15");
    await expect(start).toHaveText("16 Nov 2025");
    await expect(end).toHaveText("15 Nov 2026");
  });

  for (const [label, key] of [["Permit", "permit"], ["Pollution (PUC)", "pollution"], ["Road Tax", "tax"]] as const) {
    test(`${label} takes dates once its file is there, and loses them with it`, async ({ page }) => {
      const { vehicles, mocks } = await openVehiclesPage(page);
      await vehicles.openDocuments(SEEDED.deletable.id);
      await expect(vehicles.dateInputs(label).first()).toBeDisabled();
      await vehicles.uploadDocument(label, PNG);
      await pickDate(page, vehicles.dateInputs(label).nth(0), "2025-11-16");
      await pickDate(page, vehicles.dateInputs(label).nth(1), "2026-11-15");
      await expect.poll(() => mocks.vehicles.get(SEEDED.deletable.id)?.[`${key}_end_date`]).toBe("2026-11-15");

      await vehicles.deleteDocument(label);
      await expect(vehicles.dateInputs(label).nth(1)).toHaveText("Select date");
      expect(mocks.vehicles.get(SEEDED.deletable.id)?.[`${key}_end_date`]).toBeNull();
    });
  }

  test("the RC has no dates", async ({ page }) => {
    const { vehicles } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);
    await expect(vehicles.docCard("Registration (RC)")).toBeVisible();
    await expect(vehicles.dateInputs("Registration (RC)")).toHaveCount(0);
  });

  test("an end date before the start date is refused and the field goes back", async ({ page }) => {
    const { vehicles } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);
    await vehicles.uploadDocument("Insurance", PNG);

    const [start, end] = [vehicles.dateInputs("Insurance").nth(0), vehicles.dateInputs("Insurance").nth(1)];
    await pickDate(page, start, "2026-03-10");
    await expect(start).toHaveText("10 Mar 2026");
    await pickDate(page, end, "2026-01-01");

    await expect(page.getByText("Insurance end date must be on or after the start date")).toBeVisible();
    await expect(end).toHaveText("Select date");
  });

  test("clearing a date in the calendar removes it", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);
    await vehicles.uploadDocument("Insurance", PNG);

    const start = vehicles.dateInputs("Insurance").nth(0);
    await pickDate(page, start, "2026-03-10");
    await expect.poll(() => mocks.vehicles.get(SEEDED.deletable.id)?.insurance_start_date).toBe("2026-03-10");

    await start.click();
    await page.getByRole("button", { name: "Clear", exact: true }).click();
    await expect(start).toHaveText("Select date");
    await expect.poll(() => mocks.vehicles.get(SEEDED.deletable.id)?.insurance_start_date).toBeNull();
  });

  test("deleting a document clears its dates in the dialog, even when reopened with dates saved", async ({ page }) => {
    const { vehicles, mocks } = await openVehiclesPage(page);
    await vehicles.openDocuments(SEEDED.deletable.id);
    await vehicles.uploadDocument("Fitness Certificate (FC)", PNG);

    const soon = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);
    const [start, end] = [
      vehicles.dateInputs("Fitness Certificate (FC)").nth(0),
      vehicles.dateInputs("Fitness Certificate (FC)").nth(1),
    ];
    await pickDate(page, start, "2025-01-01");
    await expect(start).toHaveText("1 Jan 2025");
    await pickDate(page, end, soon);
    await expect.poll(() => mocks.vehicles.get(SEEDED.deletable.id)?.fc_end_date).toBe(soon);

    // Reopen so the dialog starts from a vehicle that already carries the
    // dates (the case where it used to re-sync to the old ones after a delete).
    await page.getByRole("dialog").filter({ hasText: "Document Management" }).getByRole("button", { name: "Close" }).first().click();
    await vehicles.openDocuments(SEEDED.deletable.id);
    await expect(vehicles.dateInputs("Fitness Certificate (FC)").nth(1)).not.toHaveText("Select date");

    await vehicles.deleteDocument("Fitness Certificate (FC)");

    await expect(vehicles.dateInputs("Fitness Certificate (FC)").nth(0)).toHaveText("Select date");
    await expect(vehicles.dateInputs("Fitness Certificate (FC)").nth(1)).toHaveText("Select date");
    expect(mocks.vehicles.get(SEEDED.deletable.id)?.fc_end_date).toBeNull();
  });
});

test.describe("Vehicles — photos (mocked API)", () => {
  test("upload shows the photos, viewer opens, delete removes one", async ({ page }) => {
    const { vehicles } = await openVehiclesPage(page);
    await vehicles.openPhotos(SEEDED.deletable.id);

    const input = page.getByRole("dialog").locator("input[type=file]");
    await input.setInputFiles([
      { name: "front.png", mimeType: "image/png", buffer: Buffer.from("a") },
      { name: "side.png", mimeType: "image/png", buffer: Buffer.from("b") },
    ]);
    const gallery = page.getByRole("dialog").filter({ hasText: "Vehicle photos" });
    await expect(gallery.locator("img")).toHaveCount(2);

    // Delete one (the icon shows on hover on desktop).
    const photo = gallery.locator("img").first();
    await photo.hover();
    await gallery.getByRole("button", { name: "Delete" }).first().click({ force: true });
    await page
      .getByRole("dialog")
      .filter({ hasText: "Delete Attachment" })
      .getByRole("button", { name: "Delete", exact: true })
      .click();
    await expect(gallery.locator("img")).toHaveCount(1);
  });
});

test.describe("Vehicles — delete (mocked API)", () => {
  async function tryDelete(page: import("@playwright/test").Page, number: string) {
    const { vehicles } = await openVehiclesPage(page);
    await vehicles.row(number).getByRole("button", { name: "Delete" }).click();
    await expect(page.getByRole("heading", { name: "Delete Vehicle" })).toBeVisible();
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
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(vehicles.row(SEEDED.linked.number)).toBeVisible();
  });

  test("a vehicle that is not unlocked in the database explains why it can't be deleted", async ({ page }) => {
    const vehicles = await tryDelete(page, SEEDED.locked.number);
    await expect(page.getByText(/locked against permanent deletion/)).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(vehicles.row(SEEDED.locked.number)).toBeVisible();
  });
});

function docKey(label: string): string {
  return (
    {
      "Fitness Certificate (FC)": "fc_url",
      Insurance: "insurance_url",
      "Registration (RC)": "rc_url",
      Permit: "permit_url",
      "Pollution (PUC)": "pollution_url",
      "Road Tax": "tax_url",
    } as Record<string, string>
  )[label];
}
