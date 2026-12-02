/**
 * Rupee formatters. They live in the UI library because `<Money>` needs them,
 * and the library may not import app code; `src/lib/format.ts` re-exports them
 * so the rest of the app keeps its existing import.
 */

/**
 * True when the amount has paise once rounded to the paisa (₹5,000.50, not ₹5,000).
 * Compared against the nearest rupee rather than via `value * 100`, which picks up
 * floating-point noise on very large amounts and showed a stray ".00".
 */
function hasPaise(value: number): boolean {
  return Math.abs(value - Math.round(value)) >= 0.005;
}

/**
 * Indian-format rupees: whole rupees when there are no paise (₹1,00,000), and
 * both paise digits when there are (₹5,000.50). Rounding a figure to the rupee
 * made the numbers on one screen disagree (₹1,62,000 − ₹5,001 ≠ ₹1,57,000).
 */
export function formatCurrency(value: number | null | undefined): string {
  if (value == null || Number.isNaN(Number(value))) return "—";
  const amount = Number(value);
  const digits = hasPaise(amount) ? 2 : 0;
  return `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

/** Keeps paise, for interest figures where rounding to rupees would mislead. */
export function formatCurrencyPrecise(value: number | null | undefined): string {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return `₹${Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** An amount as it was entered: Indian grouping, with paise only when there are any. */
export function formatAmount(value: number | string | null | undefined): string {
  if (value == null || value === "" || Number.isNaN(Number(value))) return "—";
  return `₹${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}
