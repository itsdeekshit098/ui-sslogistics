import { apiError } from "@/lib/apiResponse";
import { textFieldsProblem } from "@/lib/textFields";
import { isValidDateString } from "@/app/api/loans/loans.utils";
import type { CostItem } from "@/components/externalTripsPage/externalTripsPage.types";

/** ₹100 crore, the money inputs' own cap. */
export const MAX_TRIP_AMOUNT = 1_000_000_000;
const MAX_SEATS = 100;
const MAX_COST_ITEMS = 50;
const REQUIRED_COST_LABELS = ["Diesel", "Driver"];
const TEXT_LIMITS = { customer_name: 150, customer_phone: 20, from_location: 200, to_location: 200, notes: 500 };

const isBlank = (v: unknown) => v === null || v === undefined || v === "";

/**
 * Text, date and size checks shared by trips, bookings and completing a booking.
 * Postgres refused a bad date with a 500 and read the word "tomorrow" as one.
 * Which fields are required is each route's own business.
 */
export function tripInputProblem(input: object): Response | null {
  const body = input as Record<string, unknown>;
  const textError = textFieldsProblem(body, TEXT_LIMITS);
  if (textError) return textError;

  for (const [key, label] of [["start_date", "Start date"], ["end_date", "End date"]]) {
    const value = body[key];
    if (isBlank(value)) continue;
    if (!isValidDateString(value) || value < "2000-01-01" || value > "2100-12-31") {
      return apiError(`${label} must be a real date (YYYY-MM-DD)`, 400);
    }
  }

  for (const [key, label] of [["quoted_amount", "Quoted amount"], ["advance_amount", "Advance amount"], ["amount_received", "Amount received"]]) {
    if (Number(body[key]) > MAX_TRIP_AMOUNT) return apiError(`${label} is too large`, 400);
  }

  if (!isBlank(body.seating_capacity)) {
    const seats = Number(body.seating_capacity);
    if (!Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) {
      return apiError(`Seating capacity must be a whole number from 1 to ${MAX_SEATS}`, 400);
    }
  }

  if (Array.isArray(body.cost_items)) {
    if (body.cost_items.length > MAX_COST_ITEMS) return apiError(`At most ${MAX_COST_ITEMS} cost items`, 400);
    for (const item of body.cost_items as { label?: unknown; amount?: unknown }[]) {
      if (!item || typeof item !== "object") continue; // the route's own check reports it
      if (!isBlank(item.label) && (typeof item.label !== "string" || item.label.length > 100)) {
        return apiError("Each cost item label must be a short piece of text", 400);
      }
      if (Number(item.amount) > MAX_TRIP_AMOUNT) return apiError("A cost item amount is too large", 400);
    }
  }
  return null;
}

/** The costs of a completed trip: Diesel and Driver are always there. */
export function validateCostItems(
  items: unknown,
): { valid: true; parsed: CostItem[] } | { valid: false; error: string } {
  if (!Array.isArray(items)) {
    return { valid: false, error: "cost_items must be an array" };
  }

  const parsed: CostItem[] = [];
  for (const item of items) {
    if (!item || typeof item !== "object") {
      return { valid: false, error: "Each cost item must be an object" };
    }
    const label = String((item as CostItem).label || "").trim();
    const amount = Number((item as CostItem).amount);
    if (!label || !Number.isFinite(amount) || amount < 0) {
      return { valid: false, error: "Each cost item needs a label and non-negative amount" };
    }
    parsed.push({ label, amount });
  }

  for (const label of REQUIRED_COST_LABELS) {
    if (!parsed.some((item) => item.label === label)) {
      return { valid: false, error: `"${label}" cost item is required` };
    }
  }
  return { valid: true, parsed };
}
