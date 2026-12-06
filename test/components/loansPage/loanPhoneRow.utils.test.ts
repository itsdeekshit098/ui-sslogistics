import { describe, expect, it } from "vitest";
import { loanDue, loanKindLine } from "@/components/loansPage/loanPhoneRow.utils";
import type { Loan, LoanBalance } from "@/components/loansPage/loansPage.types";

const TODAY = "2026-12-04";

function loan(over: Partial<Loan> = {}, bal: Partial<LoanBalance> = {}): Loan {
  return {
    id: 1,
    loan_type: "VEHICLE_LOAN",
    status: "ACTIVE",
    collateral_description: null,
    ...over,
    balance: {
      overdue_count: 0,
      overdue_amount: 0,
      next_due_date: "2026-12-20",
      ...bal,
    },
  } as Loan;
}

describe("loanDue", () => {
  it("says how many days one overdue EMI is late, in red", () => {
    expect(loanDue(loan({}, { overdue_count: 1, next_due_date: "2026-12-01" }), TODAY)).toEqual({
      tone: "bad",
      label: "Overdue 3 days",
      variant: "destructive-subtle",
    });
    expect(loanDue(loan({}, { overdue_count: 1, next_due_date: "2026-12-03" }), TODAY).label).toBe("Overdue 1 day");
  });

  it("counts EMIs when more than one is overdue", () => {
    expect(loanDue(loan({}, { overdue_count: 2, next_due_date: "2026-11-01" }), TODAY).label).toBe("2 EMIs overdue");
  });

  it("warns in amber when the next EMI is within three days", () => {
    expect(loanDue(loan({}, { next_due_date: "2026-12-04" }), TODAY).label).toBe("Due today");
    expect(loanDue(loan({}, { next_due_date: "2026-12-05" }), TODAY).label).toBe("Due tomorrow");
    const three = loanDue(loan({}, { next_due_date: "2026-12-07" }), TODAY);
    expect(three).toEqual({ tone: "warn", label: "Due in 3 days", variant: "warning-subtle" });
  });

  it("shows a later EMI as a plain date", () => {
    expect(loanDue(loan({}, { next_due_date: "2026-12-10" }), TODAY)).toEqual({
      tone: "neutral",
      label: "Due 10 Dec",
      variant: "secondary",
    });
  });

  it("names a closed loan's status, and a loan with nothing due as paid off", () => {
    expect(loanDue(loan({ status: "CLOSED" }), TODAY).label).toBe("Closed");
    expect(loanDue(loan({}, { next_due_date: null }), TODAY)).toMatchObject({ label: "Paid off", tone: "done" });
  });
});

describe("loanKindLine", () => {
  it("adds 'loan' to a type that lacks it, and the collateral after", () => {
    expect(loanKindLine(loan({ loan_type: "PERSONAL" }))).toBe("Personal loan");
    expect(loanKindLine(loan({ loan_type: "Vehicle Loan" }))).toBe("Vehicle Loan");
    expect(loanKindLine(loan({ loan_type: "GOLD", collateral_description: "40 g chain" }))).toBe("Gold loan · 40 g chain");
  });
});

describe("fundingDue", () => {
  const funding = (over: Record<string, unknown>) =>
    ({ status: "OPEN", direction: "BORROWED", computed: { interest_due: 0 }, ...over }) as unknown as import("@/components/loansPage/loansPage.types").Funding;

  it("shows interest waiting in amber, with the right verb for lent money", async () => {
    const { fundingDue } = await import("@/components/loansPage/loanPhoneRow.utils");
    expect(fundingDue(funding({ computed: { interest_due: 11290.32 } }))).toEqual({
      tone: "warn",
      label: "₹11,290.32 due",
      variant: "warning-subtle",
    });
    expect(fundingDue(funding({ direction: "LENT", computed: { interest_due: 500 } })).label).toBe("₹500 to collect");
    expect(fundingDue(funding({})).label).toBe("Up to date");
    expect(fundingDue(funding({ status: "SETTLED" })).label).toBe("Settled");
  });
});
