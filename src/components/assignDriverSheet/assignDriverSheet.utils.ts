import type { Driver } from "@/components/driversPage/driversPage.types";
import type { BusyDriver } from "@/components/tripBookingsPage/tripBookingsPage.types";
import { rangeLabel } from "@ui/mobile/rangeCalendar";
import type { AssignTrip } from "./assignDriverSheet.types";

/** "Sat 12 – Mon 14 Dec" for a trip's first and last day. */
export function tripDaysLabel({ start_date, end_date }: Pick<AssignTrip, "start_date" | "end_date">, today: string): string {
  return rangeLabel({ start: start_date, end: end_date && end_date > start_date ? end_date : start_date }, today);
}

export interface DriverChoice {
  driver: Driver;
  line: string | null;
  busy: boolean;
}

/**
 * Active drivers matching the search, those free on the trip's days first.
 * One already on a trip then says which, and can still be picked: a driver can
 * do two short trips in a day.
 */
export function driverChoices(drivers: Driver[], busy: BusyDriver[], search: string, today: string): { free: DriverChoice[]; taken: DriverChoice[] } {
  const words = search.trim().toLowerCase();
  const trips = new Map(busy.map((b) => [b.driver_id, b.trip]));
  const free: DriverChoice[] = [];
  const taken: DriverChoice[] = [];
  for (const driver of drivers) {
    if (!driver.is_active) continue;
    if (words && ![driver.name, driver.phone, driver.place].some((v) => v?.toLowerCase().includes(words))) continue;
    const trip = trips.get(driver.id);
    if (trip) taken.push({ driver, busy: true, line: `On a trip ${tripDaysLabel(trip, today)}: ${trip.from_location || "?"} → ${trip.to_location || "?"}` });
    else free.push({ driver, busy: false, line: [driver.place, driver.phone].filter(Boolean).join(" · ") || null });
  }
  return { free, taken };
}
