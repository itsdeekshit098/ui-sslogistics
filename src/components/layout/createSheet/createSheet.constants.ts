import { CheckCircleIcon, ReceiptIcon, WalletIcon } from "@ui/icons";
import { MODULE_ICON } from "@/lib/moduleIcons";
import type { CreateSheetItem } from "./createSheet.types";

const ADMINS = ["admin", "superadmin"] as const;
const EDITORS = ["admin", "staff", "superadmin"] as const;
const EVERYONE = ["admin", "staff", "driver", "superadmin"] as const;

/**
 * What the "+" in the middle of the bottom bar can start, in the order of the
 * approved design. Money (client entries, EMIs, salary advances) is for
 * admins only, as are attendance marks; staff book, close and log; everyone
 * adds a diesel fill. Where the page opens its own form from `?new=…`, the
 * link goes straight to the form; otherwise to the page that holds it.
 */
export const CREATE_ITEMS: readonly CreateSheetItem[] = [
  { id: "booking", label: "Book a trip", hint: "Customer, route, dates, advance", href: "/admin/trip-bookings?new=booking", icon: MODULE_ICON.trips, tone: "primary", roles: EDITORS },
  { id: "completed", label: "Record a completed trip", hint: "A trip that was never booked", href: "/admin/trip-bookings?new=completed", icon: CheckCircleIcon, tone: "success", roles: EDITORS },
  { id: "attendance", label: "Mark attendance", hint: "Shifts A, B, C for today", href: "/admin/attendance", icon: MODULE_ICON.attendance, tone: "violet", roles: ADMINS },
  { id: "diesel", label: "Add diesel fill", hint: "Litres, price, odometer", href: "/admin/diesel-records?new=fill", icon: MODULE_ICON.diesel, tone: "orange", roles: EVERYONE },
  { id: "repair", label: "Log a repair", hint: "Issues, mechanic, parts", href: "/admin/repair-records?new=repair", icon: MODULE_ICON.repairs, tone: "warning", roles: EDITORS },
  { id: "client", label: "Client payment or bill", hint: "Money in from a client", href: "/admin/clients", icon: ReceiptIcon, tone: "teal", roles: ADMINS },
  { id: "emi", label: "EMI payment", hint: "Money out to a lender", href: "/admin/loans", icon: MODULE_ICON.loans, tone: "danger", roles: ADMINS },
  { id: "advance", label: "Salary advance", hint: "Cut from this month’s pay", href: "/admin/salaries", icon: WalletIcon, tone: "info", roles: ADMINS },
];
