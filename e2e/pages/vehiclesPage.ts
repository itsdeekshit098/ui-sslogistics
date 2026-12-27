import { spacedPlate } from "@ui/utils/spacedPlate";
import { expect, type Locator, type Page } from "@playwright/test";
import { installVehiclesMocks, SEEDED, type MockApi } from "../fixtures/vehicles.fixtures";
import { humanFill } from "../support/human";

const CREATE = "components-createVehicleModal-createVehicleModal";
const EDIT = "components-editVehicleModal-editVehicleModal";

/** Page object for /admin/vehicles and its document, photo and form dialogs (desktop layout). */
export class VehiclesPage {
  constructor(readonly page: Page) {}

  row(vehicleNumber: string): Locator {
    // The list spaces the number as the plate is, except while a search is on.
    const plate = new RegExp(spacedPlate(vehicleNumber).replace(/ /g, "\\s?"));
    return this.page.getByRole("row").filter({ hasText: plate });
  }

  get dialog(): Locator {
    return this.page.getByRole("dialog");
  }

  async pick(triggerTestId: string, optionName: string): Promise<void> {
    await this.page.getByTestId(triggerTestId).click();
    await this.page.getByRole("option", { name: optionName, exact: true }).click();
  }

  /** One choice in a row's "⋯" menu. */
  async rowAction(vehicleNumber: string, action: string): Promise<void> {
    await this.row(vehicleNumber).getByRole("button", { name: /^More actions/ }).click();
    await this.page.getByRole("menuitem", { name: action }).click();
  }

  async openAddForm(): Promise<void> {
    await this.page.getByTestId("vehicles-add-btn").click();
    await expect(this.page.getByRole("heading", { name: "Add a vehicle" })).toBeVisible();
  }

  async fillAddForm(values: {
    number: string;
    type: string;
    owner?: string;
    seats?: string;
  }): Promise<void> {
    await this.page.getByRole("dialog").getByRole("tab", { name: "Ours" }).or(this.page.getByRole("dialog").getByRole("button", { name: "Ours" })).or(this.page.getByRole("dialog").getByRole("radio", { name: "Ours" })).click();
    await this.pick(`${CREATE}-select-owner-name`, values.owner ?? "Mock Owner");
    await humanFill(this.page.getByTestId(`${CREATE}-input-vehicle-number`), values.number);
    await this.pick(`${CREATE}-select-vehicle-type`, values.type);
    if (values.seats) {
      await humanFill(this.page.getByTestId(`${CREATE}-input-seating-capacity`), values.seats);
    }
  }

  async saveAddForm(): Promise<void> {
    await this.page.getByTestId(`${CREATE}-button-2`).click();
  }

  async openEditForm(vehicleNumber: string): Promise<void> {
    await this.rowAction(vehicleNumber, "Edit details");
    await expect(this.page.getByRole("heading", { name: "Edit vehicle" })).toBeVisible();
  }

  editField(suffix: string): Locator {
    return this.page.getByTestId(`${EDIT}-${suffix}`);
  }

  async saveEditForm(): Promise<void> {
    await this.page.getByTestId(`${EDIT}-button-2`).click();
  }

  /** The list of a vehicle's six papers. */
  async openDocuments(vehicleId: number): Promise<void> {
    await this.page.getByTestId(`desktop-doc-btn-${vehicleId}`).click();
    await expect(this.page.getByRole("heading", { name: /^Papers · / })).toBeVisible();
  }

  async openPhotos(vehicleId: number): Promise<void> {
    await this.page.getByTestId(`vehicle-more-${vehicleId}`).click();
    await this.page.getByTestId(`desktop-images-btn-${vehicleId}`).click();
    await expect(this.page.getByRole("heading", { name: /^Photos · / })).toBeVisible();
  }

  /** From the papers list, into one paper. */
  async openPaper(name: string): Promise<void> {
    await this.page.getByTestId("papers-list").getByRole("button", { name: new RegExp(`^(Renew|Add|Open) ${name.replace(/[()]/g, "\\$&")}`) }).click();
    await expect(this.page.getByTestId("papers-list")).toBeHidden();
  }

  /** Back to the papers list. */
  async paperDone(): Promise<void> {
    await this.dialog.getByRole("button", { name: "Done" }).click();
    await expect(this.page.getByTestId("papers-list")).toBeVisible();
  }

  /** The start, then the end date of the open paper. */
  dateInputs(): Locator {
    return this.dialog.getByRole("button", { name: /^(Starts|Ends) on/ });
  }

  async uploadDocument(file: { name: string; mimeType: string; buffer: Buffer }): Promise<void> {
    await this.dialog.locator("input[type=file]").setInputFiles(file);
  }

  /** Delete → confirm for the open paper. */
  async deleteDocument(): Promise<void> {
    await this.page.getByTestId("document-sheet-delete").click();
    await this.page.getByRole("dialog").filter({ hasText: "Delete this paper?" }).getByRole("button", { name: "Delete paper", exact: true }).click();
  }
}

export async function openVehiclesPage(page: Page): Promise<{ vehicles: VehiclesPage; mocks: MockApi }> {
  const mocks = await installVehiclesMocks(page);
  await page.goto("/admin/vehicles");
  await expect(page.getByTestId("vehicles-add-btn")).toBeVisible();
  const vehicles = new VehiclesPage(page);
  await expect(vehicles.row(SEEDED.deletable.number)).toBeVisible();
  return { vehicles, mocks };
}
