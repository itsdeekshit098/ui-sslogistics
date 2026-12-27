import type { BusyWith, SeenClash, TripClash } from "@/components/tripBookingsPage/tripBookingsPage.types";
import { spacedPlate } from "@ui/utils/spacedPlate";
import { shortDay } from "@/components/tripBookingsPage/tripBookingsPhone.utils";

/** "Sun 13 Dec", or "Sat 12 Dec to Mon 14 Dec". */
export function clashDays(start: string, end: string | null): string {
  return end && end > start ? `${shortDay(start)} to ${shortDay(end)}` : shortDay(start);
}

/** The trips in the way when the server is asking whether to book twice; empty for any other refusal. */
export function clashesOf(result: { code?: string; details?: Record<string, unknown> }): TripClash[] {
  const asking = result.code === "VEHICLE_ALREADY_BOOKED" || result.code === "DRIVER_ALREADY_BOOKED";
  return asking ? ((result.details?.clashes as TripClash[] | undefined) ?? []) : [];
}

/** What "Book anyway" sends: a yes to the trips on screen and to no others. */
export function bookAnywayBody(shown: TripClash[]): { allow_double_booking: true; seen_clashes: SeenClash[] } {
  return { allow_double_booking: true, seen_clashes: shown.map(({ id, busy }) => ({ id, busy })) };
}

/** Which of the two is on another trip. */
export function whoIsBusy(clashes: TripClash[]): { vehicle: boolean; driver: boolean } {
  return { vehicle: clashes.some((c) => c.busy !== "driver"), driver: clashes.some((c) => c.busy !== "vehicle") };
}

const plateOf = (clashes: TripClash[]) => {
  const plate = clashes.find((c) => c.busy !== "driver")?.vehicles?.vehicle_number;
  return plate ? spacedPlate(plate) : "This vehicle";
};
const driverOf = (clashes: TripClash[]) => clashes.find((c) => c.busy !== "vehicle")?.drivers?.name ?? "This driver";

/** "TS 08 UA 7733 is booked", "Ravi Teja is on another trip", or that both are busy. */
export function clashTitle(clashes: TripClash[]): string {
  const { vehicle, driver } = whoIsBusy(clashes);
  if (vehicle && driver) return "Vehicle and driver are busy";
  return driver ? `${driverOf(clashes)} is on another trip` : `${plateOf(clashes)} is booked`;
}

/** Why it is asking, and when "Book anyway" makes sense. */
export function clashWhy(clashes: TripClash[], oneDay: boolean): string {
  const { vehicle, driver } = whoIsBusy(clashes);
  const when = oneDay ? "that day" : "these days";
  if (vehicle && driver) return `Both already have a trip on ${when}. Book anyway only if they can do both.`;
  const trips = clashes.length === 1 ? "a trip" : `${clashes.length} trips`;
  const all = clashes.length === 1 ? "both" : "them all";
  return driver
    ? `This driver already has ${trips} on ${when}. Book anyway only if they can drive ${all}.`
    : `This vehicle already has ${trips} on ${when}. Book anyway only if it can do ${all}.`;
}

/** The trips under a heading for whoever they keep busy; no heading when the title already says it. */
export function clashGroups(clashes: TripClash[]): { key: BusyWith; heading: string | null; trips: TripClash[] }[] {
  const headings: Record<BusyWith, string> = { both: "Vehicle and driver", vehicle: plateOf(clashes), driver: driverOf(clashes) };
  const groups = (["both", "vehicle", "driver"] as const)
    .map((key) => ({ key, trips: clashes.filter((c) => c.busy === key) }))
    .filter((g) => g.trips.length > 0);
  return groups.map((g) => ({ ...g, heading: groups.length > 1 ? headings[g.key] : null }));
}

/** The words of one trip in the way: its route, then when, for whom, and the vehicle or driver not already named, a line each. */
export function clashRow(clash: TripClash): { route: string; lines: string[] } {
  const vehicle = clash.vehicles?.vehicle_number ? spacedPlate(clash.vehicles.vehicle_number) : "No vehicle yet";
  const driver = clash.drivers?.name ? `Driver ${clash.drivers.name}` : "No driver yet";
  return {
    route: `${clash.from_location || "?"} → ${clash.to_location || "?"}`,
    lines: [
      clashDays(clash.start_date, clash.end_date),
      ...(clash.customer_name ? [clash.customer_name] : []),
      ...(clash.busy !== "vehicle" ? [vehicle] : []),
      ...(clash.busy !== "driver" ? [driver] : []),
    ],
  };
}
