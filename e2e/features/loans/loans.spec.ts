import { test, expect } from "@playwright/test";
import { humanFill } from "../../support/human";
import { apiFetch } from "../../support/apiFetch";
import { pickDate } from "../../support/pickDate";
import { LoansPage } from "../../pages/loansPage";
import {
  ENTITY_NAME,
  LENDER_NAME,
  installLoansMocks,
  type MockApi,
} from "../../fixtures/loans.fixtures";

/**
 * Fully mocked — see e2e/README.md. page.route() intercepts every /api/**
 * call with an in-memory fixture store (e2e/fixtures/loans.fixtures.ts); no
 * login, no real Supabase, no record cleanup needed.
 */

let mocks: MockApi;

test.beforeEach(async ({ page }) => {
  mocks = await installLoansMocks(page);
});

test.describe("Loans list", () => {
  test("renders stat cards, with every filter behind one button", async ({ page }) => {
    await page.goto("/admin/loans");
    await expect(page.getByRole("heading", { name: "Loans", exact: true })).toBeVisible();
    await expect(page.getByTestId("loans-summary").getByText("Left to pay")).toBeVisible();
    await expect(page.getByTestId("loans-overdue-toggle")).toHaveCount(0);

    await page.getByRole("button", { name: "Filters" }).click();
    const drawer = page.getByRole("dialog", { name: "Filter loans" });
    for (const label of ["Loan type", "In whose name", "Lender", "Order"]) {
      await expect(drawer.getByLabel(label)).toBeVisible();
    }
    await expect(drawer.getByRole("radio", { name: "Foreclosed" })).toBeVisible();
    await drawer.getByText("Overdue only").click();
    const request = page.waitForRequest((r) => r.url().includes("overdue_only=true"));
    await drawer.getByRole("button", { name: "Show results" }).click();
    await request;

    await expect(drawer).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Filters/ }).locator("[data-ui='filter-count']")).toHaveText("1");
    await page.getByRole("button", { name: "Clear all" }).first().click();
    await expect(page.getByRole("button", { name: "Clear all" })).toHaveCount(0);
  });
});

test.describe("Funding tabs", () => {
  for (const [tab, title, lenderFilter] of [
    [/^Borrowed/, "Filter private loans", 1],
    [/^Lent/, "Filter money lent", 0],
  ] as const) {
    test(`${title}: in a pop-up, kept reachable when nothing matches`, async ({ page }) => {
      // One open deal, unless settled ones are asked for: with nothing at all there is nothing to filter.
      await page.route("**/api/fundings?**", (route) => {
        const settled = route.request().url().includes("status=SETTLED");
        const deal = {
          id: 1,
          direction: lenderFilter ? "BORROWED" : "LENT",
          status: "OPEN",
          interest_mode: "PERCENT",
          start_date: "2026-01-01",
          lenders: null,
          counterparty: null,
          borrower: null,
          current_rate: null,
          computed: null,
        };
        return route.fulfill({ json: { success: true, data: { data: settled ? [] : [deal], total: settled ? 0 : 1 } } });
      });
      await page.goto("/admin/loans");
      await page.getByRole("tab", { name: tab }).click();
      await page.getByRole("button", { name: "Filters" }).click();
      const drawer = page.getByRole("dialog", { name: title });
      await expect(drawer.getByLabel("Order")).toBeVisible();
      await expect(drawer.getByLabel("Lender")).toHaveCount(lenderFilter);

      await drawer.getByText("Settled", { exact: true }).click();
      const request = page.waitForRequest((r) => r.url().includes("status=SETTLED"));
      await drawer.getByRole("button", { name: "Show results" }).click();
      await request;

      await expect(page.getByRole("button", { name: "Clear all" }).first()).toBeVisible();
      await expect(page.getByRole("button", { name: /Filters/ })).toBeVisible();
    });
  }
});

test.describe("New loan — validation", () => {
  test("blocks submission with every required field empty", async ({ page }) => {
    const loans = new LoansPage(page);
    await loans.openNewLoanModal();
    await page.getByRole("button", { name: "Save loan" }).click();

    await expect(page.getByText("Choose the loan type")).toBeVisible();
    await expect(page.getByText("Choose whose name it is in")).toBeVisible();
    await expect(page.getByText("Enter the loan amount")).toBeVisible();
    await expect(page.getByText("Choose the date the loan was given")).toBeVisible();
    await expect(page.getByText("Choose the first EMI date")).toBeVisible();
    await expect(page.getByText("Enter the EMI", { exact: true })).toBeVisible();
    await expect(page.getByText("Use a day from 1 to 31")).toBeVisible();
    await expect(page.getByText("Enter the number of EMIs")).toBeVisible();
  });

  test("rejects a first EMI date before the start date", async ({ page }) => {
    const loans = new LoansPage(page);
    await loans.openNewLoanModal();
    await loans.pickTypeahead("Loan type", "Vehicle Loan", "Vehicle Loan");
    await loans.pickTypeahead("In whose name", ENTITY_NAME, ENTITY_NAME);
    await humanFill(page.getByLabel("Loan amount"), "100000");
    await pickDate(page, page.getByLabel("Loan given on"), "2026-03-01");
    await pickDate(page, page.getByLabel("First EMI on"), "2026-01-01");
    await humanFill(page.getByLabel(/^EMI\s*\*?$/), "10000");
    await humanFill(page.getByLabel("EMI day"), "5");
    await humanFill(page.getByLabel("Number of EMIs"), "6");
    await page.getByRole("button", { name: "Save loan" }).click();

    await expect(page.getByText("The first EMI cannot be before the loan was given")).toBeVisible();
  });

  test("money fields keep paise to two places and never take an exponent or a minus sign", async ({ page }) => {
    const loans = new LoansPage(page);
    await loans.openNewLoanModal();
    const principal = page.getByLabel("Loan amount");
    await principal.pressSequentially("12.345");
    await expect(principal).toHaveValue("12.34");
    await principal.fill("");
    await principal.pressSequentially("-1e5");
    await expect(principal).toHaveValue("15");
  });

  test("the start-date picker shows what was chosen and prefills the first EMI a month on, never past that month's end", async ({
    page,
  }) => {
    const loans = new LoansPage(page);
    await loans.openNewLoanModal();
    await pickDate(page, page.getByLabel("Loan given on"), "2026-01-31");
    await expect(page.getByLabel("Loan given on")).toHaveText("31 Jan 2026");
    await expect(page.getByLabel("First EMI on")).toHaveText("28 Feb 2026");
  });

  test("rejects an EMI day outside 1–31", async ({ page }) => {
    const loans = new LoansPage(page);
    await loans.openNewLoanModal();
    await humanFill(page.getByLabel("EMI day"), "45");
    await page.getByRole("button", { name: "Save loan" }).click();
    await expect(page.getByText("Use a day from 1 to 31")).toBeVisible();
  });
});

test.describe("New loan — creates and renders", () => {
  test("creates a loan and its schedule, then shows both on the detail page", async ({
    page,
  }) => {
    const loans = new LoansPage(page);
    await loans.openNewLoanModal();
    await loans.fillValidLoanTerms(ENTITY_NAME, LENDER_NAME);
    const loanNumber = "Mock Loan 001";
    await page.getByRole("button", { name: "More details" }).click();
    await humanFill(page.getByRole("textbox", { name: "Loan number" }), loanNumber);
    await page.getByRole("button", { name: "Save loan" }).click();

    // Modal closes and the new loan is on the list.
    await expect(page.getByRole("heading", { name: "Add a loan" })).toBeHidden();
    await page.getByRole("row", { name: new RegExp(loanNumber) }).getByRole("link", { name: LENDER_NAME }).click();

    // Detail page: 6 installments at ₹45,000 each, EMI stat card matches.
    await expect(page.getByText("₹45,000").first()).toBeVisible();
    await expect(page.getByTestId("loan-emis")).toBeVisible();
    await expect(page.getByRole("row", { name: /1.*5 Feb 2026/ })).toBeVisible();

    const createWrite = mocks.payloads.find(
      ({ url, method }) => url === "/api/loans" && method === "POST",
    );
    expect(createWrite?.body).toMatchObject({ loan_number: loanNumber });
  });
});

test.describe("Loan detail — payments and reversal", () => {
  let loanId: number;

  test.beforeEach(async ({ page }) => {
    // A page must be navigated first so page.route() mocks are installed
    // and there's a document context for fetch() to run in.
    await page.goto("/admin/loans");
    const res = await apiFetch(page, "/api/loans", {
      method: "POST",
      data: {
        loan_type: "PERSONAL",
        borrower_entity_id: 501,
        lender_id: 601,
        loan_number: "Mock Pay Loan",
        principal_amount: 200000,
        start_date: "2026-01-01",
        first_emi_date: "2026-02-05",
        emi_amount: 20000,
        emi_day_of_month: 5,
        total_installments: 4,
      },
    });
    loanId = (await res.json()).data.loan.id;
  });

  test("marking an installment paid updates the balance, and it can be reversed", async ({
    page,
  }) => {
    await page.goto(`/admin/loans/${loanId}`);

    // Schedule totals 4 × ₹20,000 = ₹80,000 — not the ₹2,00,000 principal,
    // which funds this loan but isn't itself what's tracked as owed.
    await expect(page.getByText("₹80,000").first()).toBeVisible();

    await page.getByTestId("loan-emis").getByRole("button", { name: /^(Mark EMI 1 paid|Pay EMI 1 early)$/ }).click();
    const pay = page.getByRole("dialog", { name: "Mark EMI 1 paid" });
    await pay.getByRole("button", { name: "Mark paid" }).click();
    await expect(pay).toBeHidden();

    await expect(page.getByTestId("loan-left").getByText("₹60,000")).toBeVisible(); // left after ₹20,000 paid

    await page.getByRole("link", { name: "All payments" }).click();
    await page.getByTestId("loan-payments").getByRole("button", { name: /^Undo/ }).click();
    const undo = page.getByRole("dialog", { name: "Undo this payment?" });
    await expect(undo).toContainText("EMI 1 becomes unpaid");
    await undo.getByRole("button", { name: "Undo payment" }).click();
    await expect(undo).toBeHidden();
    await expect(page.getByText(/EMI 1 · undone/)).toBeVisible();

    await page.getByRole("link", { name: "Back to the loan" }).click();
    await expect(page.getByText("₹80,000").first()).toBeVisible(); // back to full outstanding
  });

  test("on a phone: Record payment in the top bar pays the next EMI, and a tap on the payment undoes it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/admin/loans/${loanId}`);
    const outstanding = page.getByTestId("loan-outstanding");
    await expect(outstanding.getByText("₹80,000")).toBeVisible();
    await expect(outstanding.getByText("0 of 4 EMIs paid")).toBeVisible();

    await page.getByTestId("loan-record-payment").click();
    await expect(page.getByRole("heading", { name: "Record EMI payment" })).toBeVisible();
    // On a phone the button names the amount it records.
    await page.getByRole("dialog").getByRole("button", { name: "Record ₹20,000" }).click();
    await expect(page.getByRole("heading", { name: "Record EMI payment" })).toBeHidden();
    await expect(outstanding.getByText("₹60,000")).toBeVisible();

    // Paid EMIs fold away under a button, so the next one due is at the top.
    await expect(page.getByTestId("installment-1")).toHaveCount(0);
    await page.getByRole("button", { name: "Show 1 paid EMI" }).click();
    await expect(page.getByTestId("installment-1")).toContainText("Paid");

    await page.getByRole("radio", { name: /Payments/ }).click();
    await page.locator("[data-testid^='payment-']").first().click();
    await page.getByRole("menuitem", { name: "Undo payment" }).click();
    const undo = page.getByRole("dialog", { name: "Undo this payment?" });
    await expect(undo.getByTestId("confirm-record")).toContainText("₹20,000 · EMI 1");
    await expect(undo).toContainText("EMI 1 becomes unpaid");
    await undo.getByRole("button", { name: "Keep it" }).click();
    await expect(undo).toBeHidden();
    await expect(outstanding.getByText("₹60,000")).toBeVisible();

    await page.locator("[data-testid^='payment-']").first().click();
    await page.getByRole("menuitem", { name: "Undo payment" }).click();
    await undo.getByRole("button", { name: "Undo payment" }).click();
    await expect(undo).toBeHidden();
    await expect(page.getByText("Undone", { exact: true })).toBeVisible();
    await expect(page.getByText(/Revers/)).toHaveCount(0);
    await expect(outstanding.getByText("₹80,000")).toBeVisible();
  });

  test("Foreclose closes the loan at the lender's figure, and reversing it reopens the loan", async ({ page }) => {
    await page.goto(`/admin/loans/${loanId}`);
    await page.getByRole("button", { name: "Foreclose" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText("This closes the loan. The 4 unpaid EMIs stop. Ask the bank to stop the auto debit too.")).toBeVisible();
    await expect(dialog.getByLabel("Final amount paid")).toHaveValue("80,000");
    await dialog.getByLabel("Final amount paid").fill("75500.50");
    // Two quick presses still make one payment.
    await dialog.getByRole("button", { name: "Pay and close loan" }).dblclick();
    await expect(dialog).toHaveCount(0);
    expect(mocks.payloads.filter((p) => p.method === "POST" && p.url.endsWith("/payments"))).toHaveLength(1);

    await expect(page.getByText("Foreclosed", { exact: true })).toBeVisible();
    const ended = page.getByTestId("loan-ended");
    await expect(ended.getByText("Final payment")).toBeVisible();
    await expect(ended.getByText("₹75,500.50")).toBeVisible();
    await expect(ended.getByText("Closed on")).toBeVisible();
    for (const name of ["Mark paid", "Bounced", "Prepayment", "Foreclose"]) {
      await expect(page.getByRole("button", { name, exact: true })).toHaveCount(0);
    }
    await expect(page.getByText(/^The 4 EMIs left were stopped/)).toBeVisible();

    await page.getByRole("row", { name: /Foreclosure/ }).getByRole("button", { name: /^Undo/ }).click();
    await expect(dialog).toContainText("The loan becomes active again");
    await dialog.getByRole("button", { name: /^Undo/ }).click();
    await expect(page.getByRole("button", { name: "Foreclose" })).toBeVisible();
    await expect(page.getByText("₹80,000").first()).toBeVisible();
  });

  test("on a phone: Foreclose is in the menu, and the closed loan offers nothing to pay", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/admin/loans/${loanId}`);
    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Foreclose" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText(/The 4 unpaid EMIs stop/)).toBeVisible();
    await dialog.getByRole("button", { name: "Pay and close loan" }).click();

    const hero = page.getByTestId("loan-outstanding");
    await expect(hero.getByText("Foreclosed")).toBeVisible();
    await expect(hero.getByText("Final payment")).toBeVisible();
    await expect(hero.getByText("₹80,000")).toBeVisible();
    await expect(hero.getByText("Closed on")).toBeVisible();
    await expect(page.getByText("Left to pay")).toHaveCount(0);
    await expect(page.getByTestId("loan-record-payment")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "More actions" })).toHaveCount(0);
    await expect(page.getByTestId("installment-1")).toContainText("Stopped");
  });

  test("on a phone: a closed loan leaves the list for the Closed loans row", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await apiFetch(page, `/api/loans/${loanId}/payments`, {
      method: "POST",
      data: { payment_type: "FORECLOSURE", amount: 100, paid_on: "2026-03-01" },
    });
    await page.goto("/admin/loans");
    const row = page.getByTestId("loans-closed-row");
    await expect(row).toContainText("1");
    await expect(page.getByText("No active loans")).toBeVisible();
    await row.click();
    await expect(page.getByText("Mock Lender Finance").first()).toBeVisible();
    await page.getByTestId("loans-back-to-active").click();
    await expect(row).toBeVisible();
  });

  test("the status filter finds foreclosed loans", async ({ page }) => {
    await apiFetch(page, `/api/loans/${loanId}/payments`, {
      method: "POST",
      data: { payment_type: "FORECLOSURE", amount: 100, paid_on: "2026-03-01" },
    });
    await page.goto("/admin/loans");
    await page.getByRole("button", { name: "Filters" }).click();
    const drawer = page.getByRole("dialog", { name: "Filter loans" });
    await drawer.getByText("Foreclosed", { exact: true }).click();
    const request = page.waitForRequest((r) => r.url().includes("status=FORECLOSED"));
    await drawer.getByRole("button", { name: "Show results" }).click();
    await request;
    await expect(page.getByRole("row", { name: /Mock Pay Loan/ })).toContainText("Foreclosed");
    await expect(page.getByRole("row", { name: /Mock Pay Loan/ })).toContainText("₹0");
  });

  test(
    "a schedule-shaping edit after a reversed payment rebuilds that installment — getProtectedInstallmentIds excludes reversed pairs",
    async ({ page }) => {
      // Pay installment 1, then reverse it — the loan is now genuinely
      // unpaid, but loan_payments still has two rows referencing it (the
      // original payment and its reversal, both carrying installment_id).
      const detail = await (await apiFetch(page, `/api/loans/${loanId}`)).json();
      const installmentId = detail.data.installments[0].id;

      await apiFetch(page, `/api/loans/${loanId}/payments`, {
        method: "POST",
        data: { payment_type: "EMI", installment_id: installmentId, amount: 20000, paid_on: "2026-02-04" },
      });
      const payments = await (await apiFetch(page, `/api/loans/${loanId}`)).json();
      const paymentId = payments.data.payments[0].id;
      await apiFetch(page, `/api/loans/${loanId}/payments/${paymentId}/reverse`, { method: "POST", data: {} });

      // Bump the EMI amount — a schedule-shaping edit that should rebuild
      // every unpaid installment, including #1.
      await apiFetch(page, "/api/loans", { method: "PUT", data: { id: loanId, emi_amount: 99000 } });

      const after = await (await apiFetch(page, `/api/loans/${loanId}`)).json();
      const first = after.data.installments[0];
      expect(first.amount_due).toBe(99000);
    },
  );
});
