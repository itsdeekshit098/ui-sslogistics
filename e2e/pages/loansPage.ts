import { expect, type Page } from "@playwright/test";
import { humanFill } from "../support/human";
import { pickDate } from "../support/pickDate";

/**
 * Page object for /admin/loans (the Loans list, the New Loan modal, and the
 * typeahead fields shared with Private Fundings on the same page).
 */
export class LoansPage {
  constructor(private readonly page: Page) {}

  async openNewLoanModal(): Promise<void> {
    await this.page.goto("/admin/loans");
    await this.page.getByTestId("loans-primary-action-btn").click();
    await expect(this.page.getByRole("heading", { name: "Add a loan" })).toBeVisible();
  }

  async pickTypeahead(label: string, searchText: string, optionName: string): Promise<void> {
    const field = this.page.getByLabel(label);
    await field.click();
    await humanFill(field, searchText);
    await this.page.getByRole("option", { name: optionName }).click();
  }

  async fillValidLoanTerms(entityName: string, lenderName: string): Promise<void> {
    await this.pickTypeahead("Loan type", "Vehicle Loan", "Vehicle Loan");
    await this.pickTypeahead("In whose name", entityName, entityName);
    await this.pickTypeahead("Bank or company", lenderName, lenderName);
    await humanFill(this.page.getByLabel("Loan amount"), "500000");
    await pickDate(this.page, this.page.getByLabel("Loan given on"), "2026-01-01");
    await pickDate(this.page, this.page.getByLabel("First EMI on"), "2026-02-05");
    await humanFill(this.page.getByLabel(/^EMI\s*\*?$/), "45000");
    await humanFill(this.page.getByLabel("EMI day"), "5");
    await humanFill(this.page.getByLabel("Number of EMIs"), "6");
  }
}
