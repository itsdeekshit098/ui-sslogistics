import { CalendarIcon, HomeIcon, RouteIcon } from "@ui/icons";

/**
 * The screens one tap away on a phone, either side of the "+" (Add new):
 * Home and Trips, then Attendance and More. Diesel moved into the "+" sheet
 * (decision 0031). A tab shows only to a role that can open its page.
 */
export const BOTTOM_NAV_ITEMS = [
  { name: "Home", href: "/admin", icon: HomeIcon },
  { name: "Trips", href: "/admin/trip-bookings", icon: RouteIcon },
  { name: "Attendance", href: "/admin/attendance", icon: CalendarIcon },
] as const;
