import { supabaseAdmin } from "@/lib/supabase";
import { DATED_PAPERS, type PaperInfo } from "@/lib/datedPapers";
import { addDays, parseDate } from "@/lib/dateOnly";
import { readAll } from "@/lib/readAll";
import { computeExpiryStatus } from "@/utils/expiryStatus";
import { FIRST_DATED_PAPERS, isMissingPaperDates } from "@/app/api/vehicles/paper-dates.utils";

// What is late and what is coming up, one row per EMI, paper or trip. Home's
// counts (/api/home/summary) and the Notifications page
// (/api/notifications/attention) both read it, by the same rules as the module
// pages, so the two can never disagree. Nothing here is stored: a row leaves
// only when the EMI is paid, the paper renewed or the trip has started.

/** An EMI is late once its day has passed unpaid: the statuses `loan_balances` counts as overdue. */
export const LATE_EMI = ["OVERDUE", "BOUNCED"] as const;
/** EMIs and trips are "coming up" for a week, papers for 30 days (`getStatusDates`). */
export const COMING_DAYS = 7;

const DAY_MS = 86_400_000;

/** Whole days from one YYYY-MM-DD date to another; negative when the second is earlier. */
export function dayGap(from: string, to: string): number {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / DAY_MS);
}

export interface AttentionEmi {
  kind: "emi";
  id: number;
  loan_id: number;
  date: string;
  /** Days late (late), or days to go (coming up). */
  days: number;
  amount: number;
  lender: string | null;
  vehicle_number: string | null;
  bounced: boolean;
}

export interface AttentionPaper {
  kind: "paper";
  vehicle_id: number;
  paper: PaperInfo["key"];
  /** "FC", "Insurance". */
  name: string;
  date: string;
  days: number;
  vehicle_number: string;
}

export interface AttentionTrip {
  kind: "trip";
  id: number;
  date: string;
  days: number;
  from_location: string;
  to_location: string;
  customer_name: string;
  vehicle_number: string | null;
}

export type AttentionItem = AttentionEmi | AttentionPaper | AttentionTrip;

export type PaperVehicle = { id: number; vehicle_number: string; status: string | null } & Partial<Record<PaperInfo["end"], string | null>>;

/** Every vehicle's plate, status and paper end dates; before sql/56 is applied, the two older papers only. */
export async function loadVehiclePapers() {
  const read = async (papers: readonly PaperInfo[]) => {
    const { data, error } = await supabaseAdmin.from("vehicles").select(["id", "vehicle_number", "status", ...papers.map((p) => p.end)].join(", "));
    return { data: data as unknown as PaperVehicle[] | null, error };
  };
  const all = await read(DATED_PAPERS);
  return isMissingPaperDates(all.error) ? read(FIRST_DATED_PAPERS) : all;
}

/** Papers past their end date, and those ending by `cutoff`, one row each. `later` is the first one after that. */
export function paperItems(vehicles: PaperVehicle[], today: string, cutoff: string) {
  const late: AttentionPaper[] = [];
  const coming: AttentionPaper[] = [];
  let later: AttentionPaper | null = null;
  for (const v of vehicles) {
    for (const p of DATED_PAPERS) {
      const date = v[p.end];
      const status = computeExpiryStatus(date, today, cutoff);
      if (!date || !status) continue;
      const item: AttentionPaper = {
        kind: "paper",
        vehicle_id: v.id,
        paper: p.key,
        name: p.name,
        date,
        days: Math.abs(dayGap(today, date)),
        vehicle_number: v.vehicle_number,
      };
      if (status === "expired") late.push(item);
      else if (status === "expiring_soon") coming.push(item);
      else if (!later || date < later.date) later = item;
    }
  }
  return { late, coming, later };
}

interface EmiRow {
  id: number;
  loan_id: number;
  due_date: string;
  amount_remaining: number | string;
  status: string;
}
type LoanRow = { id: number; lenders: { name: string } | null; vehicles: { vehicle_number: string } | null };

/** Unpaid EMIs of active loans: the late ones, those due in the next week, and the first one after. */
export async function loadEmiItems(today: string) {
  const loans = await readAll<LoanRow>((from, to) =>
    supabaseAdmin.from("loans").select("id, lenders:lender_id (name), vehicles:vehicle_id (vehicle_number)").eq("status", "ACTIVE").order("id").range(from, to),
  );
  const byId = new Map(loans.map((l) => [l.id, l]));
  const ids = [...byId.keys()];
  if (ids.length === 0) return { late: [] as AttentionEmi[], coming: [] as AttentionEmi[], later: null };

  const columns = "id, loan_id, due_date, amount_remaining, status";
  const until = addDays(today, COMING_DAYS);
  const [lateRows, comingRows, next] = await Promise.all([
    readAll<EmiRow>((from, to) =>
      supabaseAdmin.from("loan_installment_state").select(columns).in("loan_id", ids).in("status", LATE_EMI).order("due_date").order("id").range(from, to),
    ),
    readAll<EmiRow>((from, to) =>
      supabaseAdmin
        .from("loan_installment_state")
        .select(columns)
        .in("loan_id", ids)
        .in("status", ["PENDING", "PARTIAL"])
        .gte("due_date", today)
        .lte("due_date", until)
        .order("due_date")
        .order("id")
        .range(from, to),
    ),
    supabaseAdmin
      .from("loan_installment_state")
      .select(columns)
      .in("loan_id", ids)
      .in("status", ["PENDING", "PARTIAL"])
      .gt("due_date", until)
      .order("due_date")
      .order("id")
      .limit(1),
  ]);
  if (next.error) throw next.error;

  const item = (row: EmiRow): AttentionEmi => ({
    kind: "emi",
    id: row.id,
    loan_id: row.loan_id,
    date: row.due_date,
    days: Math.abs(dayGap(today, row.due_date)),
    amount: Number(row.amount_remaining) || 0,
    lender: byId.get(row.loan_id)?.lenders?.name ?? null,
    vehicle_number: byId.get(row.loan_id)?.vehicles?.vehicle_number ?? null,
    bounced: row.status === "BOUNCED",
  });
  return { late: lateRows.map(item), coming: comingRows.map(item), later: ((next.data ?? []) as EmiRow[]).map(item)[0] ?? null };
}

type TripRow = Omit<AttentionTrip, "kind" | "date" | "days" | "vehicle_number"> & { start_date: string; vehicles: { vehicle_number: string | null } | null };

/** Confirmed trips starting today or in the next week, and the first one after. */
export async function loadTripItems(today: string) {
  const until = addDays(today, COMING_DAYS);
  const columns = "id, customer_name, from_location, to_location, start_date, vehicles (vehicle_number)";
  const [rows, next] = await Promise.all([
    readAll<TripRow>((from, to) =>
      supabaseAdmin.from("trip_bookings").select(columns).eq("status", "confirmed").gte("start_date", today).lte("start_date", until).order("start_date").order("id").range(from, to),
    ),
    supabaseAdmin.from("trip_bookings").select(columns).eq("status", "confirmed").gt("start_date", until).order("start_date").order("id").limit(1),
  ]);
  if (next.error) throw next.error;
  const item = ({ start_date, vehicles, ...row }: TripRow): AttentionTrip => ({
    kind: "trip",
    id: row.id,
    date: start_date,
    days: dayGap(today, start_date),
    from_location: row.from_location,
    to_location: row.to_location,
    customer_name: row.customer_name,
    vehicle_number: vehicles?.vehicle_number ?? null,
  });
  return { coming: rows.map(item), later: ((next.data ?? []) as unknown as TripRow[]).map(item)[0] ?? null };
}

const ORDER = { emi: 0, trip: 1, paper: 2 } as const;

/** The latest first under Late, the soonest first under Coming up; EMIs before trips and papers on the same day. */
export function byDate(a: AttentionItem, b: AttentionItem): number {
  return a.date.localeCompare(b.date) || ORDER[a.kind] - ORDER[b.kind];
}
