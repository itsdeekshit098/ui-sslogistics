import { createListSlice, LIST_STALE_MS, type ListState } from "./createListSlice";

/** One vehicle as the pickers need it — the columns GET /api/vehicles/all returns. */
export interface VehicleSummary {
  id: number;
  vehicle_number: string;
  vehicle_type: string;
  seating_capacity: number | null;
  company: string | null;
  model: string | null;
  status: string | null;
  fuel_type: string | null;
  expected_kml: number | null;
  tank_capacity: number | null;
}

/** How long a loaded list is reused; the same for every stored list. */
export const VEHICLES_STALE_MS = LIST_STALE_MS;

export type VehiclesState = ListState<VehicleSummary>;

/**
 * Every vehicle, for the pickers. Built like every other stored list (see
 * createListSlice): loads only when missing, stale, or forced; two screens
 * asking at once share one call.
 */
export const vehiclesList = createListSlice<VehicleSummary>("vehicles", "/api/vehicles/all", {
  // This route answers with the array itself, not { data: [...] }.
  parse: (data) => (data as VehicleSummary[] | null) ?? [],
  fallbackError: "Failed to load vehicles",
});

/** Pass `{ force: true }` to load even when the list is fresh. */
export const loadVehicles = vehiclesList.load;

/**
 * Forget the list. Call after a vehicle is added, edited or deleted, and on
 * sign-out; any page that needs vehicles then loads them again.
 */
export const clearVehicles = vehiclesList.clear;

export default vehiclesList.reducer;
