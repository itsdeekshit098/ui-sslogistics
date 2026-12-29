import { expect, type Page } from "@playwright/test";
import { humanFill } from "../support/human";

/** Page object for /admin/entities (Firms & Owners). */
export class EntitiesPage {
  constructor(private readonly page: Page) {}

  async openNewEntityModal(): Promise<void> {
    await this.page.goto("/admin/entities");
    await this.page.getByTestId("entities-add-btn").click();
    await expect(this.page.getByRole("heading", { name: "Add a firm or person" })).toBeVisible();
  }

  async createPerson(name: string): Promise<void> {
    await this.openNewEntityModal();
    await humanFill(this.page.getByRole("dialog").getByLabel(/^Name/), name);
    await this.page.getByRole("dialog").getByRole("radio", { name: "Person" }).click();
    await this.page.getByRole("dialog").getByRole("radio", { name: "Outside" }).click();
    await this.page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
    await expect(this.page.getByRole("heading", { name: "Add a firm or person" })).toBeHidden();
  }

  /** Types a search and waits for its answer: the list reloads then, which closes an open row menu. */
  async searchFor(name: string): Promise<void> {
    const answered = this.page.waitForResponse((res) => {
      const url = new URL(res.url());
      return url.pathname === "/api/entities" && url.searchParams.get("search") === name;
    });
    await humanFill(this.page.getByTestId("entities-search-input"), name);
    await answered;
  }
}
