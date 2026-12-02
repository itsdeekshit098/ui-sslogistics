import { apiError } from "@/lib/apiResponse";
import { textFieldsProblem } from "@/lib/textFields";
import { isValidDateString } from "@/app/api/loans/loans.utils";

/** Far above any real value; they catch a slipped decimal point or `1e20`. */
export const MAX_FUEL_LITRES = 2_000;
export const MAX_PRICE_PER_LITRE = 1_000;
export const MAX_ODOMETER = 9_999_999;

const TEXT_LIMITS = { driver_name: 200, station: 200, payment_method: 50, receipt_number: 100, notes: 500 };

/** What the form offers, and what the table's check constraint accepts. */
export const PAYMENT_METHODS = ["Cash", "Card", "UPI", "Fleet"] as const;

/** A clock set a little differently, or a later time today, is fine; next week is not. */
const AHEAD_MS = 24 * 60 * 60 * 1000;

/**
 * The checks shared by adding and editing a diesel record. One entry dated in
 * the future used to block every later entry for that vehicle, so the date is
 * checked here as well as the sizes and text.
 */
export function dieselInputProblem(input: object, now = Date.now()): Response | null {
  const body = input as Record<string, unknown>;
  const textError = textFieldsProblem(body, TEXT_LIMITS);
  if (textError) return textError;

  // Anything else reaches the table's check constraint and comes back as a 500.
  const method = body.payment_method;
  if (method !== null && method !== undefined && method !== "" && !(PAYMENT_METHODS as readonly unknown[]).includes(method)) {
    return apiError(`Payment method must be one of ${PAYMENT_METHODS.join(", ")}`, 400);
  }

  const limits: [string, number, string][] = [
    ["fuel_litres", MAX_FUEL_LITRES, "Fuel litres"],
    ["price_per_l", MAX_PRICE_PER_LITRE, "Price per litre"],
    ["current_odo", MAX_ODOMETER, "Odometer reading"],
  ];
  for (const [key, max, label] of limits) {
    const value = body[key];
    if (value === null || value === undefined || value === "") continue;
    if (Number(value) > max) return apiError(`${label} cannot be more than ${max}`, 400);
  }

  const date = body.fill_date;
  if (date !== null && date !== undefined && date !== "") {
    const time = typeof date === "string" ? Date.parse(date) : Number.NaN;
    if (Number.isNaN(time) || !isValidDateString(String(date).slice(0, 10))) {
      return apiError("Fill date must be a real date", 400);
    }
    if (time > now + AHEAD_MS) return apiError("Fill date cannot be in the future", 400);
    if (time < Date.UTC(2000, 0, 1)) return apiError("Fill date is too far in the past", 400);
  }
  return null;
}
