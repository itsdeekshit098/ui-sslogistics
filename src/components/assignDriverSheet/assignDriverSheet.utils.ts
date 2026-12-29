import type { Driver } from "@/components/driversPage/driversPage.types";
import type { BusyDriver, BusyVehicle } from "@/components/tripBookingsPage/tripBookingsPage.types";
import { vehicleKeywords } from "@/lib/vehicleLabel";
import type { VehicleSummary } from "@/store/vehiclesSlice";
import { rangeLabel } from "@ui/mobile/rangeCalendar";
import { spacedPlate } from "@ui/utils/spacedPlate";
import type { AssignTrip } from "./assignDriverSheet.types";
import type { AssignChoice } from "./assignList";

/** "Sat 12 – Mon 14 Dec" for a trip's first and last day. */
export function tripDaysLabel({ start_date, end_date }: Pick<AssignTrip, "start_date" | "end_date">, today: string): string {
  return rangeLabel({ start: start_date, end: end_date && end_date > start_date ? end_date : start_date }, today);
}

/** The query both "who is busy" reads take: the trip's days, leaving the trip itself out. */
export function busyDaysQuery(trip: AssignTrip): string {
  const days = new URLSearchParams({ start_date: trip.start_date, except_id: String(trip.id) });
  if (trip.end_date) days.set("end_date", trip.end_date);
  return days.toString();
}

const onATrip = (trip: BusyDriver["trip"], today: string) => `On a trip ${tripDaysLabel(trip, today)}: ${trip.from_location || "?"} → ${trip.to_location || "?"}`;

interface Choices {
  free: AssignChoice[];
  taken: AssignChoice[];
}

/**
 * Active drivers matching the search, those free on the trip's days first.
 * One already on a trip then says which, and can still be picked: a driver can
 * do two short trips in a day.
 */
export function driverChoices(drivers: Driver[], busy: BusyDriver[], search: string, today: string): Choices {
  const words = search.trim().toLowerCase();
  const trips = new Map(busy.map((b) => [b.driver_id, b.trip]));
  const found: Choices = { free: [], taken: [] };
  for (const { id, name, phone, place, is_active } of drivers) {
    if (!is_active) continue;
    if (words && ![name, phone, place].some((v) => v?.toLowerCase().includes(words))) continue;
    const trip = trips.get(id);
    if (trip) found.taken.push({ id, title: name, warn: true, line: onATrip(trip, today) });
    else found.free.push({ id, title: name, warn: false, line: [place, phone].filter(Boolean).join(" · ") || null });
  }
  return found;
}

/**
 * Vehicles matching the search, those free on the trip's days first. One in
 * maintenance, or with fewer seats than were booked, says so and can still be
 * picked, as in the booking form.
 */
export function vehicleChoices(vehicles: VehicleSummary[], seats: number | null, busy: BusyVehicle[], search: string, today: string): Choices {
  const words = search.trim().toLowerCase();
  const trips = new Map(busy.map((b) => [b.vehicle_id, b.trip]));
  const found: Choices = { free: [], taken: [] };
  for (const vehicle of vehicles) {
    if (words && !vehicleKeywords(vehicle).some((v) => v.toLowerCase().includes(words))) continue;
    const title = spacedPlate(vehicle.vehicle_number);
    const trip = trips.get(vehicle.id);
    if (trip) {
      found.taken.push({ id: vehicle.id, title, warn: true, line: onATrip(trip, today) });
      continue;
    }
    const inMaintenance = vehicle.status === "Maintenance";
    const tooSmall = seats !== null && vehicle.seating_capacity !== null && vehicle.seating_capacity < seats;
    const about = [
      inMaintenance ? "In maintenance" : [vehicle.company, vehicle.model].filter(Boolean).join(" "),
      vehicle.seating_capacity ? `${vehicle.seating_capacity} seats${tooSmall ? `, ${seats} booked` : ""}` : null,
    ];
    found.free.push({ id: vehicle.id, title, warn: inMaintenance || tooSmall, line: about.filter(Boolean).join(" · ") || null });
  }
  // Ready ones first; the rest keep the server's order.
  found.free.sort((a, b) => Number(a.warn) - Number(b.warn));
  return found;
}
