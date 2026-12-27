import { supabaseAdmin } from "@/lib/supabase";
import { requireAdminAuth } from "@/lib/auth";
import { apiSuccess, handleApiError, serverError } from "@/lib/apiResponse";
import { isAdmin } from "@/lib/routePermissions";
import { DATED_PAPERS, type PaperInfo } from "@/lib/datedPapers";
import { getStatusDates } from "@/utils/expiryStatus";
import { buildLoanSummary } from "@/services/loanSummary";
import { loadSalarySheet } from "../../driver-salaries/driver-salaries.data";
import { computeForFundings } from "../../fundings/route";
import { FIRST_DATED_PAPERS, isMissingPaperDates } from "../../vehicles/paper-dates.utils";
import type { VehicleDocs } from "../summary/home-summary.utils";
import type { HomeDetails } from "./home-details.types";
import { daysBetween, indianDay, interestDue, nextPayments, papersEnded, tripsToClose, type FundingToPay, type TripToClose } from "./home-details.utils";

// The names, dates and oldest items behind Home's counts, for the desktop
// Home. Its own route so `/api/home/summary`, which every page and the Flutter
// app ask for, stays small and unchanged. Reads the same tables and rules as
// the summary, so the two can't disagree. Drivers have their own Home.

type VehicleRow = { vehicle_number: string } & VehicleDocs;

interface EmiRow {
  due_date: string;
  amount_remaining: number | string;
  loans: { lenders: { name: string } | null } | null;
}

/** Every vehicle's plate, status and paper end dates; before sql/56 is applied, the two older papers only. */
async function loadVehicles() {
  const read = async (papers: readonly PaperInfo[]) => {
    const { data, error } = await supabaseAdmin.from("vehicles").select(["vehicle_number", "status", ...papers.map((p) => p.end)].join(", "));
    return { data: data as unknown as VehicleRow[] | null, error };
  };
  const all = await read(DATED_PAPERS);
  return isMissingPaperDates(all.error) ? read(FIRST_DATED_PAPERS) : all;
}

const lenderOf = (row: EmiRow) => row.loans?.lenders?.name ?? "Loan";

/** The admins' block: loans, private loans and salaries. */
async function loadMoney(today: string, until: string): Promise<{ money: HomeDetails["money"] } | { error: unknown }> {
  const { data: active, error: loansError } = await supabaseAdmin.from("loans").select("id, lenders:lender_id (name)").eq("status", "ACTIVE");
  if (loansError) return { error: loansError };
  const loanById = new Map((active ?? []).map((l) => [l.id as number, l as unknown as NonNullable<EmiRow["loans"]>]));
  const ids = [...loanById.keys()];

  const [late, upcoming, fundings, loans, salaries] = await Promise.all([
    supabaseAdmin
      .from("loan_installment_state")
      .select("loan_id, due_date, amount_remaining")
      .in("loan_id", ids)
      .lt("due_date", today)
      // PARTIAL too: a part-paid EMI past its due date still has money late.
      .in("status", ["OVERDUE", "BOUNCED", "PARTIAL"])
      .order("due_date", { ascending: true })
      .limit(1),
    supabaseAdmin
      .from("loan_installment_state")
      .select("loan_id, due_date, amount_remaining, status")
      .in("loan_id", ids)
      .gte("due_date", today)
      .lte("due_date", until)
      .order("due_date", { ascending: true }),
    supabaseAdmin
      .from("fundings")
      .select("id, interest_mode, interest_due_day, lenders:funder_id (name)")
      .eq("status", "OPEN")
      // Money we owe only: what others owe us (LENT) is never added to it.
      .eq("direction", "BORROWED"),
    buildLoanSummary(),
    loadSalarySheet(today.slice(0, 7)),
  ]);
  for (const res of [late, upcoming, fundings]) if (res.error) return { error: res.error };

  const withLoan = (row: { loan_id: unknown }) => ({ ...row, loans: loanById.get(row.loan_id as number) ?? null }) as unknown as EmiRow;
  const oldest = (late.data ?? []).map(withLoan)[0];
  const emis = (upcoming.data ?? []).filter((r) => r.status !== "PAID" && r.status !== "WAIVED").map(withLoan);

  const fundingRows = (fundings.data ?? []) as unknown as { id: number; interest_mode: "PERCENT" | "FIXED"; interest_due_day: number | null; lenders: { name: string } | null }[];
  const { computed } = await computeForFundings(fundingRows);
  const toPay = fundingRows.map((f): FundingToPay => ({
    id: f.id,
    name: f.lenders?.name ?? "Private loan",
    interest_due_day: f.interest_due_day,
    interest_due: computed.get(f.id)?.interest_due ?? 0,
    monthly_interest: computed.get(f.id)?.monthly_interest ?? 0,
  }));

  return {
    money: {
      oldest_overdue_emi: oldest ? { lender: lenderOf(oldest), days_late: daysBetween(oldest.due_date, today) } : null,
      interest_due: interestDue(toPay),
      next_payments: nextPayments(
        emis.map((e) => ({ due_date: e.due_date, amount: e.amount_remaining, lender: lenderOf(e) })),
        toPay,
        today,
        until,
      ),
      monthly_emi: loans.totalMonthlyEmi,
      salaries_this_month: salaries.totals.net_pay,
    },
  };
}

export async function GET() {
  try {
    const user = await requireAdminAuth();
    const admin = isAdmin(user.role);
    const { today, cutoff } = getStatusDates();

    const [vehicles, toClose, repairs, moneyResult] = await Promise.all([
      loadVehicles(),
      supabaseAdmin
        .from("trip_bookings")
        .select("customer_name, quoted_amount, advance_amount")
        .eq("status", "confirmed")
        .lt("start_date", today)
        .order("start_date", { ascending: true })
        .order("id", { ascending: true }),
      supabaseAdmin
        .from("repair_records")
        .select("repair_date, issues, vehicles (vehicle_number)", { count: "exact" })
        .eq("status", "Open")
        .order("repair_date", { ascending: true })
        .limit(1),
      admin ? loadMoney(today, cutoff) : { money: null },
    ]);

    for (const res of [vehicles, toClose, repairs]) if (res.error) return serverError(res.error);
    if ("error" in moneyResult) return serverError(moneyResult.error as Parameters<typeof serverError>[0]);

    const fleet = vehicles.data ?? [];
    const oldest = ((repairs.data ?? []) as unknown as { repair_date: string; issues: string[] | null; vehicles: { vehicle_number: string } | null }[])[0];

    const details: HomeDetails = {
      today,
      papers_ended: papersEnded(fleet, today),
      to_close: tripsToClose((toClose.data ?? []) as TripToClose[], admin),
      vehicles: {
        maintenance: fleet.filter((v) => v.status === "Maintenance").length,
        idle: fleet.filter((v) => v.status === "Idle").length,
      },
      repairs: {
        open: repairs.count ?? 0,
        oldest: oldest
          ? {
              vehicle_number: oldest.vehicles?.vehicle_number ?? null,
              issue: oldest.issues?.[0] ?? null,
              days_open: Math.max(0, daysBetween(indianDay(oldest.repair_date), today)),
            }
          : null,
      },
      money: moneyResult.money,
    };
    return apiSuccess(details);
  } catch (err) {
    return handleApiError(err);
  }
}
