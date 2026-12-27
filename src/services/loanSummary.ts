import { supabaseAdmin } from "@/lib/supabase";
import { todayInIndia } from "@/lib/dateOnly";

// Loan portfolio figures shared by /api/loans (its summary) and
// /api/home/summary (Home's Money block), so the two can never disagree.
// Balances come from the loan_balances view (sql/31_add_loans.sql).

export interface LoanBalance {
  loan_id: number;
  total_payable: number;
  total_paid: number;
  total_charges: number;
  outstanding: number;
  installments_paid: number;
  installments_left: number;
  next_due_date: string | null;
  next_due_amount: number | null;
  overdue_count: number;
  overdue_amount: number;
  final_due_date: string | null;
  last_payment_date: string | null;
}

/**
 * Fetches balances for the loans on this page in one query and returns them as
 * a Map, rather than a lookup per row.
 */
export async function fetchLoanBalances(
  loanIds: number[],
): Promise<Map<number, LoanBalance>> {
  const map = new Map<number, LoanBalance>();
  if (loanIds.length === 0) return map;

  const { data } = await supabaseAdmin
    .from("loan_balances")
    .select("*")
    .in("loan_id", loanIds);

  for (const row of (data ?? []) as LoanBalance[]) {
    map.set(row.loan_id, row);
  }
  return map;
}

/** Portfolio totals for the stat cards, across all active loans. */
export async function buildLoanSummary() {
  const { data: activeLoans } = await supabaseAdmin
    .from("loans")
    .select("id, emi_amount")
    .eq("status", "ACTIVE");

  const active = activeLoans ?? [];
  const balances = await fetchLoanBalances(active.map((l) => l.id as number));

  let totalOutstanding = 0;
  let totalMonthlyEmi = 0;
  let overdueCount = 0;
  let overdueAmount = 0;
  let dueThisMonth = 0;

  // "This month" is bounded by the month's last day so a 31-day month doesn't
  // spill into the next one.
  // Today in India, not the server's UTC date: in the first 5½ hours of the 1st
  // (IST) UTC is still the previous month, which would shift "this month".
  const [year, month] = todayInIndia().split("-").map(Number);
  const monthEnd = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);

  for (const loan of active) {
    const balance = balances.get(loan.id as number);
    totalMonthlyEmi += Number(loan.emi_amount) || 0;
    if (!balance) continue;

    totalOutstanding += Number(balance.outstanding) || 0;
    overdueCount += Number(balance.overdue_count) || 0;
    overdueAmount += Number(balance.overdue_amount) || 0;
    if (balance.next_due_date && balance.next_due_date <= monthEnd) {
      dueThisMonth += 1;
    }
  }

  // Scoped to BORROWED only — mixing in LENT fundings would total money we owe
  // together with money owed to us, which must never happen (sql/35).
  const { data: borrowedOpenFundings, count: openFundings } = await supabaseAdmin
    .from("fundings")
    .select("id", { count: "exact" })
    .eq("status", "OPEN")
    .eq("direction", "BORROWED");

  // How many are lent out: a count for its tab, never added to what is owed.
  const { count: openLent } = await supabaseAdmin
    .from("fundings")
    .select("id", { count: "exact", head: true })
    .eq("status", "OPEN")
    .eq("direction", "LENT");

  const { data: fundingRows } = await supabaseAdmin
    .from("funding_balances")
    .select("principal_outstanding")
    .in("funding_id", (borrowedOpenFundings ?? []).map((f) => f.id as number));

  const fundingPrincipalOutstanding = (fundingRows ?? []).reduce(
    (sum, row) => sum + (Number(row.principal_outstanding) || 0),
    0,
  );

  return {
    totalOutstanding,
    totalMonthlyEmi,
    dueThisMonth,
    overdueCount,
    overdueAmount,
    activeLoans: active.length,
    openFundings: openFundings ?? 0,
    openLent: openLent ?? 0,
    fundingPrincipalOutstanding,
  };
}

