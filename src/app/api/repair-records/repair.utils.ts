import { isValidDateString, parseId } from "@/app/api/loans/loans.utils";
import { todayInIndia } from "@/lib/dateOnly";

/** ₹100 crore, the money inputs' own cap. */
export const MAX_REPAIR_COST = 1_000_000_000;
const MAX_DESCRIPTION = 2_000;
const MAX_ISSUES = 50;
const MAX_ISSUE_NAME = 100;
const MAX_PART_NAME = 200;
const MAX_PART_NOTES = 500;
/** A hundred years. A longer warranty pushed the expiry past what a date can hold. */
const MAX_WARRANTY = { months: 1_200, years: 100 };

const isBlank = (v: unknown) => v === null || v === undefined || (typeof v === "string" && v.trim() === "");

function textProblem(value: unknown, label: string, max: number): string | null {
  if (isBlank(value)) return null;
  if (typeof value !== "string") return `${label} must be text`;
  return value.trim().length > max ? `${label} can be at most ${max} characters` : null;
}

/** Size, date and text rules for one part. Presence is checked by the caller. */
export function partLimitsProblem(part: Record<string, unknown>, today = todayInIndia()): string | null {
  if (isBlank(part.cost)) return "cost is required";
  if (Number(part.cost) > MAX_REPAIR_COST) return "cost is too large";
  const date = typeof part.purchase_date === "string" ? part.purchase_date.trim() : part.purchase_date;
  if (!isBlank(date)) {
    if (!isValidDateString(date)) return "purchase date must be a real date (YYYY-MM-DD)";
    if (date > today) return "purchase date cannot be in the future";
    if (date < "2000-01-01") return "purchase date is too far in the past";
  }
  const unit = part.warranty_duration_unit === "years" ? "years" : "months";
  if (Number(part.warranty_duration) > MAX_WARRANTY[unit]) return "warranty is too long";
  return (
    textProblem(part.part_name, "name", MAX_PART_NAME) ??
    textProblem(part.notes, "notes", MAX_PART_NOTES) ??
    (isBlank(part.repair_record_id) || parseId(part.repair_record_id) !== null ? null : "invalid repair record")
  );
}

/** Size, date and text rules for a repair record, on create and on edit. */
export function repairLimitsProblem(input: object, now = Date.now()): string | null {
  const body = input as Record<string, unknown>;
  if (!isBlank(body.cost) && Number(body.cost) > MAX_REPAIR_COST) return "Cost is too large";

  const date = body.repair_date;
  if (!isBlank(date)) {
    const time = typeof date === "string" ? Date.parse(date) : Number.NaN;
    if (Number.isNaN(time) || !isValidDateString(String(date).slice(0, 10))) return "Repair date must be a real date";
    if (time > now + 24 * 60 * 60 * 1000) return "Repair date cannot be in the future";
  }

  if (Array.isArray(body.issues)) {
    if (body.issues.length > MAX_ISSUES) return `At most ${MAX_ISSUES} issues`;
    const bad = body.issues.some((i) => typeof i !== "string" || !i.trim() || i.length > MAX_ISSUE_NAME);
    if (bad) return "Each issue must be a short piece of text";
  }

  return textProblem(body.description, "Description", MAX_DESCRIPTION);
}
