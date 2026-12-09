import type { Entity } from "@/components/entitiesPage/entitiesPage.types";
import type { BankAccount } from "@/components/bankAccountsPage/bankAccountsPage.types";
import type { Lender } from "@/components/loansPage/loansPage.types";
import type { Driver } from "@/components/driversPage/driversPage.types";
import type { Technician, SpecializationOption } from "@/components/techniciansPage/techniciansPage.types";
import type { Vendor } from "@/components/repairRecordsPage/repairRecordsPage.types";
import { createListSlice } from "./createListSlice";

/**
 * The lists that dropdowns in several forms share, each loaded once and kept
 * in the store (see createListSlice for the rules). A screen filters what it
 * needs (active only, people only, one kind of lender) from the one list.
 *
 * Any screen that adds a record calls the list's `add`; any screen that edits,
 * deletes or switches one off calls its `clear`.
 */

/** Active firms and people. Staff may read these (the route is requireAdminAuth). */
export const entitiesList = createListSlice<Entity>("entities", "/api/entities?is_active=true", {
  fallbackError: "Failed to load firms and people",
});

/** Our active bank accounts. Admin only on the server. */
export const bankAccountsList = createListSlice<BankAccount>("bankAccounts", "/api/bank-accounts?is_active=true", {
  fallbackError: "Failed to load bank accounts",
});

/** Active lenders of both kinds: institutions (loans) and private funders (fundings). Admin only. */
export const lendersList = createListSlice<Lender>("lenders", "/api/lenders", {
  fallbackError: "Failed to load lenders",
});

/** Every driver, inactive included (200 is the route's page cap); forms that want active ones filter. */
export const driversList = createListSlice<Driver>("drivers", "/api/drivers?include_inactive=true&pageSize=200", {
  fallbackError: "Failed to load drivers",
});

/** Every technician, inactive included. */
export const techniciansList = createListSlice<Technician>(
  "technicians",
  "/api/technicians?include_inactive=true&pageSize=200",
  { fallbackError: "Failed to load technicians" },
);

/** Technician specialisations. This route answers with the array itself. */
export const specializationsList = createListSlice<SpecializationOption>("specializations", "/api/specializations", {
  // Anything but a list reads as empty, so an odd answer never breaks the page.
  parse: (data) => (Array.isArray(data) ? (data as SpecializationOption[]) : []),
  fallbackError: "Failed to load specialisations",
});

/** Parts vendors (100 is the route's page cap). */
export const vendorsList = createListSlice<Vendor>("vendors", "/api/vendors?pageSize=100", {
  fallbackError: "Failed to load vendors",
});

/** Part names for the part pickers (100 is the route's cap). */
export const partOptionsList = createListSlice<{ id: number; name: string }>(
  "partOptions",
  "/api/part-options?limit=100",
  { fallbackError: "Failed to load part names" },
);

/** Every list above, for clearing them all at sign-out. */
export const allLists = [
  entitiesList,
  bankAccountsList,
  lendersList,
  driversList,
  techniciansList,
  specializationsList,
  vendorsList,
  partOptionsList,
] as const;
