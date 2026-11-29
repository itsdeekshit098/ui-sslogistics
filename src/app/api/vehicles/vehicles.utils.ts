import { apiError } from "@/lib/apiResponse";

/**
 * The most vehicles any one response returns: the page-size cap on
 * GET /api/vehicles and the row limit on GET /api/vehicles/all. The fleet is
 * about 50 vehicles today, so this leaves plenty of room.
 */
export const MAX_VEHICLES = 200;

/** Default page size for GET /api/vehicles when the caller sends none. */
export const DEFAULT_PAGE_SIZE = 50;

/**
 * The columns a vehicle picker needs (dropdowns on diesel, trips, repairs,
 * warranty, loans, deployments). GET /api/vehicles/all returns only these.
 */
export const VEHICLE_SUMMARY_COLUMNS =
  "id, vehicle_number, vehicle_type, seating_capacity, company, model, status, fuel_type, expected_kml, tank_capacity";

/**
 * A page number or page size from the query string. Only whole numbers of 1
 * or more count; anything else ("abc", "1.5", "0", "") falls back to the
 * default rather than reaching `.range()`, where a fraction is a 500.
 */
export function parseWholeNumber(value: string | null, fallback: number): number {
  if (value === null || !/^\d{1,9}$/.test(value.trim())) return fallback;
  const n = Number(value.trim());
  return n >= 1 ? n : fallback;
}

/** Longest text each free-text vehicle field may hold. */
const TEXT_LIMITS: Record<string, number> = {
  vehicle_number: 20,
  vehicle_type: 30,
  company: 100,
  model: 100,
  truck_type: 50,
  container_length: 30,
  axle_type: 50,
  container_body_type: 50,
  owner_name: 200,
};

/**
 * Text fields must be text and not too long. Without this an object was saved
 * as "[object Object]" and a 5,000-character model name was accepted.
 * Empty or absent fields are left to the other checks.
 */
export function validateVehicleText(body: Record<string, unknown>): Response | null {
  for (const [key, max] of Object.entries(TEXT_LIMITS)) {
    const value = body[key];
    if (value === null || value === undefined || value === "") continue;
    if (typeof value !== "string") {
      return apiError(`${key} must be text`, 400);
    }
    if (value.trim().length > max) {
      return apiError(`${key} can be at most ${max} characters`, 400);
    }
  }
  return null;
}

/** Allowed range for each number field, and whether it must be whole. */
const NUMBER_LIMITS: Record<string, { max: number; whole: boolean; label: string }> = {
  seating_capacity: { max: 100, whole: true, label: "Seating Capacity" },
  expected_kml: { max: 100, whole: false, label: "Expected Km/L" },
  tank_capacity: { max: 2000, whole: false, label: "Tank Capacity" },
};

/**
 * Number fields must be a real number in a sensible range. A number or a
 * numeric string is accepted (and stored as a number); "12abc", negatives,
 * fractions of a seat and 1e20 are refused. Empty or absent fields are skipped.
 */
export function validateVehicleNumbers(body: Record<string, unknown>): Response | null {
  for (const [key, { max, whole, label }] of Object.entries(NUMBER_LIMITS)) {
    const value = body[key];
    if (value === null || value === undefined || value === "") continue;

    let n: number;
    if (typeof value === "number") {
      n = value;
    } else if (typeof value === "string" && /^\d+(\.\d+)?$/.test(value.trim())) {
      n = Number(value.trim());
    } else {
      return apiError(`${label} must be a number`, 400);
    }

    if (!Number.isFinite(n) || n < 0 || n > max) {
      return apiError(`${label} must be between 0 and ${max}`, 400);
    }
    if (whole && !Number.isInteger(n)) {
      return apiError(`${label} must be a whole number`, 400);
    }
    body[key] = n;
  }
  return null;
}
