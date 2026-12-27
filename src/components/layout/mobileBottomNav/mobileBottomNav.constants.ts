import { MODULE_ICON } from "@/lib/moduleIcons";
import { canRoleAccessPage, type UserRole } from "@/lib/routePermissions";

/**
 * The screens one tap away on a phone, either side of the "+" (Add new):
 * Home and Trips, then Attendance and More. Diesel moved into the "+" sheet
 * (decision 0031), except for a driver, who has no Trips and no "+" (their
 * one form is the big button on Home) and gets a Diesel tab instead
 * (decision 0035).
 */
const BOTTOM_NAV_ITEMS = [
  { name: "Home", href: "/admin", icon: MODULE_ICON.home },
  { name: "Trips", href: "/admin/trip-bookings", icon: MODULE_ICON.trips },
  { name: "Attendance", href: "/admin/attendance", icon: MODULE_ICON.attendance },
  { name: "Diesel", href: "/admin/diesel-records", icon: MODULE_ICON.diesel, driverOnly: true },
] as const;

/** The tabs a role gets: only pages it can open, in the bar's order. */
export function bottomNavItems(role: UserRole | null) {
  return BOTTOM_NAV_ITEMS.filter(
    (item) => !!role && canRoleAccessPage(item.href, role) && (!("driverOnly" in item) || role === "driver"),
  );
}
