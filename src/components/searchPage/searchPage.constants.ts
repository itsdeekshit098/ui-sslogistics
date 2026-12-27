import { MODULE_ICON } from "@/lib/moduleIcons";

/**
 * Where the phone Search screen can look: each list's own search, opened
 * with what was typed (`?search=…`). There is no search across every module
 * yet; that needs its own server route (decision 0032).
 */
export const SEARCH_SCOPES = [
  { id: "trips", label: "Trips", href: "/admin/trip-bookings", icon: MODULE_ICON.trips, hint: "Customer, place or phone" },
  { id: "vehicles", label: "Vehicles", href: "/admin/vehicles", icon: MODULE_ICON.vehicles, hint: "Vehicle number" },
  { id: "drivers", label: "Drivers", href: "/admin/drivers", icon: MODULE_ICON.drivers, hint: "Name, phone or licence" },
  { id: "clients", label: "Clients", href: "/admin/clients", icon: MODULE_ICON.clients, hint: "Client name" },
  { id: "loans", label: "Loans", href: "/admin/loans", icon: MODULE_ICON.loans, hint: "Lender, loan number or vehicle" },
] as const;

export type SearchScopeId = (typeof SEARCH_SCOPES)[number]["id"];
