import { formatCurrency, formatDate, formatDayMonth, formatMonth } from "@/lib/format";
import type { LedgerEntry } from "@/components/clientsPage/clientsPage.types";

const TYPE_TITLES: Record<string, string> = {
  OPENING: "Opening balance",
  BILL: "Bill",
  PAYMENT: "Payment",
  ADJUSTMENT: "Adjustment",
};

/** "Bill INV-1042", "Payment", "Opening balance". */
export function entryTitle(entry: LedgerEntry): string {
  const base = TYPE_TITLES[entry.entry_type] ?? entry.entry_type;
  // The server stores a reversal as an adjustment, whatever it cancels, so
  // naming that type would call a reversed payment an "adjustment".
  if (entry.is_reversal) return entry.entry_type === "ADJUSTMENT" ? "Reversal" : `Reversal of ${base.toLowerCase()}`;
  return entry.invoice_no ? `${base} ${entry.invoice_no}` : base;
}

/** "28 Nov" this year, "28 Nov 2025" for an earlier one. */
export function entryDate(date: string, today: string): string {
  return date.slice(0, 4) === today.slice(0, 4) ? formatDayMonth(date) : formatDate(date);
}

/** Under the title: when, what for, and how it was paid. */
export function entryLine(entry: LedgerEntry, today: string): string {
  return [
    entryDate(entry.entry_date, today),
    entry.period_month ? `for ${formatMonth(entry.period_month)}` : null,
    entry.description,
    entry.payment_method,
    entry.reference,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** A bill adds to what is owed (+), a payment takes from it (−). */
export function signedAmount(entry: LedgerEntry): string {
  return `${entry.direction === "CREDIT" ? "−" : "+"} ${formatCurrency(entry.amount)}`;
}

/** The status badge beside a client's name: owes money, holds an advance, or square. */
export function balanceBadge(
  outstanding: number,
  advance: number,
): { label: string; variant: "warning-subtle" | "success-subtle" | "secondary" } {
  if (advance > 0) return { label: "Advance held", variant: "success-subtle" };
  if (outstanding > 0) return { label: "Owes money", variant: "warning-subtle" };
  return { label: "Settled up", variant: "secondary" };
}

/** Whole days from a YYYY-MM-DD date to today (0 on the day itself). */
export function daysSince(date: string, today: string): number {
  const at = (d: string) => {
    const [y, m, day] = d.slice(0, 10).split("-").map(Number);
    return Date.UTC(y, m - 1, day);
  };
  return Math.max(0, Math.round((at(today) - at(date)) / 86_400_000));
}
