import { todayInIndia } from "@/lib/dateOnly";
import { apiError } from "@/lib/apiResponse";
import { DATED_PAPERS } from "@/lib/datedPapers";
import { isValidDateString } from "@/app/api/loans/loans.utils";
import { VEHICLE_TYPES } from "@/components/vehiclesPage/vehiclesPage.types";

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
const NUMBER_LIMITS: Record<string, { min: number; max: number; whole: boolean; label: string }> = {
  seating_capacity: { min: 1, max: 100, whole: true, label: "Seating Capacity" },
  expected_kml: { min: 0, max: 100, whole: false, label: "Expected Km/L" },
  tank_capacity: { min: 0, max: 2000, whole: false, label: "Tank Capacity" },
};

/**
 * Number fields must be a real number in a sensible range. A number or a
 * numeric string is accepted (and stored as a number); "12abc", negatives,
 * fractions of a seat and 1e20 are refused. Empty or absent fields are skipped.
 */
export function validateVehicleNumbers(body: Record<string, unknown>): Response | null {
  for (const [key, { min, max, whole, label }] of Object.entries(NUMBER_LIMITS)) {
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

    if (!Number.isFinite(n) || n < min || n > max) {
      return apiError(`${label} must be between ${min} and ${max}`, 400);
    }
    if (whole && !Number.isInteger(n)) {
      return apiError(`${label} must be a whole number`, 400);
    }
    body[key] = n;
  }
  return null;
}

/**
 * The type must be one the database enum holds, and the last service date a real
 * `YYYY-MM-DD` day. Postgres refused an unknown type or 30 February with a 500,
 * and read the word "tomorrow" as a date. Empty or absent fields are skipped.
 */
export function validateVehicleChoices(body: Record<string, unknown>): Response | null {
  const type = body.vehicle_type;
  if (type !== null && type !== undefined && type !== "" && !VEHICLE_TYPES.some((t) => t.value === type)) {
    return apiError(`Invalid vehicle type. Allowed values: ${VEHICLE_TYPES.map((t) => t.value).join(", ")}`, 400);
  }
  const serviced = body.last_service_date;
  if (serviced !== null && serviced !== undefined && serviced !== "" && !isValidDateString(serviced)) {
    return apiError("Last Service Date must be a real date (YYYY-MM-DD)", 400);
  }
  return null;
}

/** A service date after today in India. A service that has not happened is not the last one. */
export function isFutureServiceDate(value: unknown): boolean {
  return typeof value === "string" && value > todayInIndia();
}

export const FUTURE_SERVICE_DATE_MESSAGE = "Last Service Date cannot be in the future";

/** The dates of the papers that have them. */
export const PAPER_DATE_FIELDS = DATED_PAPERS.flatMap((p) => [p.start, p.end]);

/** Whether an update names the vehicle and nothing but paper dates: all that staff may change. */
export function changesOnlyPaperDates(body: Record<string, unknown>): boolean {
  const fields = Object.keys(body).filter((key) => key !== "id");
  return fields.length > 0 && fields.every((key) => (PAPER_DATE_FIELDS as readonly string[]).includes(key));
}
