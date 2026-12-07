import { CalendarIcon, FuelIcon, GridIcon, RouteIcon } from "@ui/icons";

/**
 * The four screens people use every day, one tap away on phones. Everything
 * else is on Home and in Menu. Shown to a role only if it can open the page.
 */
export const BOTTOM_NAV_ITEMS = [
  { name: "Home", href: "/admin", icon: GridIcon },
  { name: "Trips", href: "/admin/trip-bookings", icon: RouteIcon },
  { name: "Attendance", href: "/admin/attendance", icon: CalendarIcon },
  { name: "Diesel", href: "/admin/diesel-records", icon: FuelIcon },
] as const;
