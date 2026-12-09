import { Building2Icon, LandmarkIcon, RouteIcon, TruckIcon, UsersIcon } from "@ui/icons";

/**
 * Where the phone Search screen can look: each list's own search, opened
 * with what was typed (`?search=…`). There is no search across every module
 * yet; that needs its own server route (decision 0032).
 */
export const SEARCH_SCOPES = [
  { id: "trips", label: "Trips", href: "/admin/trip-bookings", icon: RouteIcon, hint: "Customer, place or phone" },
  { id: "vehicles", label: "Vehicles", href: "/admin/vehicles", icon: TruckIcon, hint: "Vehicle number" },
  { id: "drivers", label: "Drivers", href: "/admin/drivers", icon: UsersIcon, hint: "Name, phone or licence" },
  { id: "clients", label: "Clients", href: "/admin/clients", icon: Building2Icon, hint: "Client name" },
  { id: "loans", label: "Loans", href: "/admin/loans", icon: LandmarkIcon, hint: "Lender, loan number or vehicle" },
] as const;

export type SearchScopeId = (typeof SEARCH_SCOPES)[number]["id"];
