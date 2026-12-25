import { CalendarIcon, FuelIcon, HomeIcon, RouteIcon } from "@ui/icons";
import { canRoleAccessPage, type UserRole } from "@/lib/routePermissions";

/**
 * The screens one tap away on a phone, either side of the "+" (Add new):
 * Home and Trips, then Attendance and More. Diesel moved into the "+" sheet
 * (decision 0031), except for a driver, who has no Trips and no "+" (their
 * one form is the big button on Home) and gets a Diesel tab instead
 * (decision 0035).
 */
const BOTTOM_NAV_ITEMS = [
  { name: "Home", href: "/admin", icon: HomeIcon },
  { name: "Trips", href: "/admin/trip-bookings", icon: RouteIcon },
  { name: "Attendance", href: "/admin/attendance", icon: CalendarIcon },
  { name: "Diesel", href: "/admin/diesel-records", icon: FuelIcon, driverOnly: true },
] as const;

/** The tabs a role gets: only pages it can open, in the bar's order. */
export function bottomNavItems(role: UserRole | null) {
  return BOTTOM_NAV_ITEMS.filter(
    (item) => !!role && canRoleAccessPage(item.href, role) && (!("driverOnly" in item) || role === "driver"),
  );
}
