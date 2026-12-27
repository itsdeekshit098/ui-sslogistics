import { supabaseAdmin } from "@/lib/supabase";
import { requireUserAuth } from "@/lib/auth";
import { apiSuccess, handleApiError, serverError } from "@/lib/apiResponse";
import { canEdit, isAdmin } from "@/lib/routePermissions";
import { getStatusDates } from "@/utils/expiryStatus";
import { buildLoanSummary } from "@/services/loanSummary";
import { loadDay } from "../../driver-attendance/driver-attendance.data";
import type { HomeSummary, HomeUpcomingTrip } from "./home-summary.types";
import { attendanceCounts, monthBounds, sumLitres, vehicleCounts, type VehicleDocs } from "./home-summary.utils";
import { DATED_PAPERS, type PaperInfo } from "@/lib/datedPapers";
import { FIRST_DATED_PAPERS, isMissingPaperDates } from "../../vehicles/paper-dates.utils";

// Home's figures in one call, for the web phone Home and the Flutter app.
// Every number is worked out here from the same tables and views the module
// routes read, so Home can't disagree with a module. "Today" is India's.
//
// Roles (as the pages they point at): drivers see diesel and nothing about
// trips or vehicles; staff see operations; admins also see attendance to mark
// and the money block (loans and clients are admin-only, reads included).

interface UpcomingRow {
  id: number;
  customer_name: string;
  from_location: string;
  to_location: string;
  start_date: string;
  end_date: string | null;
  vehicles: { vehicle_number: string | null } | null;
  drivers: { name: string | null } | null;
}

const TRIP_COLUMNS = "id, customer_name, from_location, to_location, start_date, end_date, vehicles (vehicle_number), drivers (name)";

function toTrip(row: UpcomingRow): HomeUpcomingTrip {
  return {
    id: row.id,
    customer_name: row.customer_name,
    from_location: row.from_location,
    to_location: row.to_location,
    start_date: row.start_date,
    end_date: row.end_date,
    vehicle_number: row.vehicles?.vehicle_number ?? null,
    driver_name: row.drivers?.name ?? null,
  };
}

/** Every vehicle's status and paper end dates; before sql/56 is applied, the two older papers only. */
async function loadVehiclePapers() {
  const read = async (papers: readonly PaperInfo[]) => {
    const { data, error } = await supabaseAdmin.from("vehicles").select(["status", ...papers.map((p) => p.end)].join(", "));
    return { data: data as unknown as VehicleDocs[] | null, error };
  };
  const all = await read(DATED_PAPERS);
  return isMissingPaperDates(all.error) ? read(FIRST_DATED_PAPERS) : all;
}

export async function GET() {
  try {
    const user = await requireUserAuth();
    const operations = canEdit(user.role);
    const admin = isAdmin(user.role);
    const { today, cutoff } = getStatusDates();
    const month = monthBounds(today);

    const [diesel, onRoad, toClose, noDriver, vehicles, upcoming] = await Promise.all([
      supabaseAdmin.from("diesel_records").select("fuel_litres").gte("fill_date", month.from).lt("fill_date", month.before),
      operations
        ? supabaseAdmin
              .from("trip_bookings")
              .select("id", { count: "exact", head: true })
              .eq("status", "confirmed")
              .lte("start_date", today)
              // `today` is todayInIndia(), never user text.
              .or(`end_date.gte.${today},and(end_date.is.null,start_date.eq.${today})`)
        : null,
      operations
        ? supabaseAdmin
              .from("trip_bookings")
              .select("id", { count: "exact", head: true })
              .eq("status", "confirmed")
              .lt("start_date", today)
        : null,
      operations
        ? supabaseAdmin
              .from("trip_bookings")
              .select(TRIP_COLUMNS, { count: "exact" })
              .eq("status", "confirmed")
              .gte("start_date", today)
              .is("driver_id", null)
              .order("start_date", { ascending: true })
              .order("id", { ascending: true })
              .limit(1)
        : null,
      operations ? loadVehiclePapers() : null,
      operations
        ? supabaseAdmin
            .from("trip_bookings")
            .select(TRIP_COLUMNS)
            .eq("status", "confirmed")
            .gte("start_date", today)
            .order("start_date", { ascending: true })
            .order("id", { ascending: true })
            .limit(3)
        : null,
    ]);

    for (const res of [diesel, onRoad, toClose, noDriver, vehicles, upcoming]) {
      if (res && "error" in res && res.error) return serverError(res.error);
    }

    const [day, loans, clients] = await Promise.all([
      admin ? loadDay(user, today) : null,
      admin ? buildLoanSummary() : null,
      admin ? supabaseAdmin.from("client_balances").select("outstanding") : null,
    ]);
    if (clients?.error) return serverError(clients.error);

    const attendance = day ? attendanceCounts(day.drivers) : null;
    const fleet = vehicles ? vehicleCounts(vehicles.data ?? [], today, cutoff) : null;
    const owed = (clients?.data ?? []).map((r) => Number(r.outstanding) || 0).filter((n) => n > 0);

    const summary: HomeSummary = {
      today,
      today_stats: {
        trips_on_road: onRoad ? (onRoad.count ?? 0) : null,
        drivers_marked: attendance ? attendance.marked : null,
        drivers_to_mark: attendance ? attendance.toMark : null,
        vehicles_active: fleet ? fleet.active : null,
        vehicles_total: fleet ? fleet.total : null,
        vehicles_papers_due: fleet ? fleet.papersDue : null,
        diesel_litres_month: sumLitres(diesel.data ?? []),
      },
      needs_you: {
        trips_to_close: toClose ? (toClose.count ?? 0) : null,
        drivers_unmarked: attendance ? attendance.toMark - attendance.marked : null,
        bookings_without_driver: noDriver ? (noDriver.count ?? 0) : null,
        documents_expiring: fleet ? fleet.expiring : null,
        documents_expired: fleet ? fleet.expired : null,
        emis_overdue: loans ? loans.overdueCount : null,
      },
      money: loans
        ? {
            clients_owe: owed.reduce((a, b) => a + b, 0),
            clients_with_dues: owed.length,
            loans_outstanding: loans.totalOutstanding,
            emis_overdue_amount: loans.overdueAmount,
            emis_due_this_month: loans.dueThisMonth,
          }
        : null,
      coming_up: upcoming ? ((upcoming.data ?? []) as unknown as UpcomingRow[]).map(toTrip) : null,
      next_without_driver: ((noDriver?.data ?? []) as unknown as UpcomingRow[]).map(toTrip)[0] ?? null,
    };

    return apiSuccess(summary);
  } catch (err) {
    return handleApiError(err);
  }
}
