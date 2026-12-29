import { NextResponse } from "next/server";
import { isValidDateString, parseId } from "@/app/api/loans/loans.utils";
import { apiError, serverError } from "@/lib/apiResponse";
import { formatDate } from "@/lib/format";
import { supabaseAdmin } from "@/lib/supabase";
import type { BusyDriver, BusyVehicle, TripClash } from "@/components/tripBookingsPage/tripBookingsPage.types";

const VEHICLE_ALREADY_BOOKED = "VEHICLE_ALREADY_BOOKED";
const DRIVER_ALREADY_BOOKED = "DRIVER_ALREADY_BOOKED";

interface TripDays {
  /** Valid YYYY-MM-DD dates (`tripInputProblem` has checked them, or the database holds them). */
  startDate: string;
  endDate: string | null;
  /** The booking being edited, which cannot clash with itself. */
  exceptId?: number;
}

interface ClashQuery extends TripDays {
  /** Null when there is no vehicle, or when it need not be asked about. */
  vehicleId: number | null;
  driverId: number | null;
}

/**
 * The trips that share at least one day with these dates and have this vehicle
 * or this driver, each once and marked with which. Cancelled ones don't count;
 * finished ones do. A trip without an end date runs for its start day only.
 */
export async function findTripClashes({ vehicleId, driverId, ...days }: ClashQuery): Promise<{ clashes: TripClash[]; error: unknown }> {
  if (!vehicleId && !driverId) return { clashes: [], error: null };
  const query = tripsOnDays(days);
  const mine = vehicleId && driverId ? query.or(`vehicle_id.eq.${vehicleId},driver_id.eq.${driverId}`) : vehicleId ? query.eq("vehicle_id", vehicleId) : query.eq("driver_id", driverId);
  const { data, error } = await mine.order("start_date", { ascending: true });
  const rows = (data ?? []) as unknown as (Omit<TripClash, "busy"> & { vehicle_id: number | null; driver_id: number | null })[];
  const clashes = rows.map((row): TripClash => {
    const vehicle = !!vehicleId && row.vehicle_id === vehicleId;
    const driver = !!driverId && row.driver_id === driverId;
    return { ...row, busy: vehicle && driver ? "both" : driver ? "driver" : "vehicle" };
  });
  return { clashes, error };
}

/**
 * Whether the request says yes to every trip in the way. `seen_clashes` lists
 * the ones the person was shown, so one booked in the meantime is asked about.
 * Without the list, `allow_double_booking` covers vehicles only: a client that
 * sends no list was written before drivers were checked and never showed one.
 */
function accepts(clashes: TripClash[], { allow_double_booking, seen_clashes }: ClashAnswer): boolean {
  if (allow_double_booking !== true) return false;
  if (seen_clashes === undefined) return clashes.every((c) => c.busy === "vehicle");
  if (!Array.isArray(seen_clashes)) return false;
  return clashes.every((c) => seen_clashes.some((seen) => seen?.id === c.id && (seen.busy === c.busy || seen.busy === "both")));
}

interface ClashAnswer {
  allow_double_booking?: unknown;
  seen_clashes?: unknown;
}

/**
 * Looks for trips in the way of a booking, vehicle and driver at once.
 * `refusal` is the answer to send back when there is one; `bookedOver` are the
 * trips the person agreed to, for the activity log.
 */
export async function checkClashes(query: ClashQuery, answer: ClashAnswer): Promise<{ refusal: NextResponse | null; bookedOver: number[] }> {
  const { clashes, error } = await findTripClashes(query);
  if (error) return { refusal: serverError(error), bookedOver: [] };
  if (clashes.length > 0 && !accepts(clashes, answer)) return { refusal: alreadyBooked(clashes), bookedOver: [] };
  return { refusal: null, bookedOver: clashes.map((c) => c.id) };
}

/** Every trip sharing a day with these dates, whoever it is for: the one place the day rule is written. */
function tripsOnDays({ startDate, endDate, exceptId }: TripDays) {
  const lastDay = endDate && endDate > startDate ? endDate : startDate;
  const query = supabaseAdmin
    .from("trip_bookings")
    .select("id, status, customer_name, from_location, to_location, start_date, end_date, vehicle_id, driver_id, vehicles(vehicle_number), drivers(name)")
    .neq("status", "cancelled")
    // It begins by our last day, and it ends on or after our first. Asking for
    // "or begins" as well covers a trip with no end date.
    .lte("start_date", lastDay)
    .or(`end_date.gte.${startDate},start_date.gte.${startDate}`);
  return exceptId === undefined ? query : query.neq("id", exceptId);
}

/** More trips than this on the same few days is not a real fleet. */
const MAX_BUSY_TRIPS = 500;

type BusyTrip = BusyDriver["trip"];

/** Whoever or whatever is already on a trip those days, each with the first of their trips, by the clash day rule. */
async function findBusy(column: "driver_id" | "vehicle_id", days: TripDays): Promise<{ busy: { id: number; trip: BusyTrip }[]; error: unknown }> {
  const { data, error } = await tripsOnDays(days).not(column, "is", null).order("start_date", { ascending: true }).limit(MAX_BUSY_TRIPS);
  const first = new Map<number, BusyTrip>();
  for (const row of (data ?? []) as unknown as (BusyTrip & { driver_id: number; vehicle_id: number })[]) {
    if (first.has(row[column])) continue;
    const { id, from_location, to_location, start_date, end_date } = row;
    first.set(row[column], { id, from_location, to_location, start_date, end_date });
  }
  return { busy: [...first].map(([id, trip]) => ({ id, trip })), error };
}

export async function findBusyDrivers(days: TripDays): Promise<{ busy: BusyDriver[]; error: unknown }> {
  const { busy, error } = await findBusy("driver_id", days);
  return { busy: busy.map(({ id, trip }) => ({ driver_id: id, trip })), error };
}

export async function findBusyVehicles(days: TripDays): Promise<{ busy: BusyVehicle[]; error: unknown }> {
  const { busy, error } = await findBusy("vehicle_id", days);
  return { busy: busy.map(({ id, trip }) => ({ vehicle_id: id, trip })), error };
}

/** The days in `?start_date&end_date&except_id=`, or the 400 to answer with. */
export function daysAsked(req: Request): { days: TripDays; refusal: null } | { days: null; refusal: NextResponse } {
  const { searchParams } = new URL(req.url);
  const startDate = searchParams.get("start_date");
  const endDate = searchParams.get("end_date") || null;
  const except = searchParams.get("except_id");
  const refuse = (message: string) => ({ days: null, refusal: apiError(message, 400) });

  if (!startDate || !isValidDateString(startDate)) return refuse("start_date must be a date (YYYY-MM-DD)");
  if (endDate && !isValidDateString(endDate)) return refuse("end_date must be a date (YYYY-MM-DD)");
  if (endDate && endDate < startDate) return refuse("end_date cannot be before start_date");
  const exceptId = except === null ? undefined : parseId(except);
  if (exceptId === null) return refuse("Invalid booking ID");
  return { days: { startDate, endDate, exceptId }, refusal: null };
}

/** "TS08UA7733 already has a trip on these days: A to B, 1 Jul 2026 to 3 Jul 2026 and 1 more". */
function sentence(who: string, clashes: TripClash[]): string {
  const [first] = clashes;
  const days = first.end_date && first.end_date > first.start_date ? `${formatDate(first.start_date)} to ${formatDate(first.end_date)}` : formatDate(first.start_date);
  const more = clashes.length > 1 ? ` and ${clashes.length - 1} more` : "";
  return `${who} already has a trip on these days: ${first.from_location ?? "?"} to ${first.to_location ?? "?"}, ${days}${more}`;
}

/**
 * The 409 that asks "book it anyway?". The message stands on its own for a
 * client that only shows errors; `clashes` lets one draw the trips and offer to
 * send the same request again with `allow_double_booking: true` and
 * `seen_clashes`. A clash with the vehicle in it keeps the vehicle's code.
 */
function alreadyBooked(clashes: TripClash[]): NextResponse {
  const forVehicle = clashes.filter((c) => c.busy !== "driver");
  const forDriver = clashes.filter((c) => c.busy !== "vehicle");
  const error = [
    ...(forVehicle.length > 0 ? [sentence(forVehicle[0].vehicles?.vehicle_number ?? "This vehicle", forVehicle)] : []),
    ...(forDriver.length > 0 ? [sentence(forDriver[0].drivers?.name ?? "This driver", forDriver)] : []),
  ].join(". ");
  return NextResponse.json(
    { success: false, error, code: forVehicle.length > 0 ? VEHICLE_ALREADY_BOOKED : DRIVER_ALREADY_BOOKED, clashes },
    { status: 409 },
  );
}
