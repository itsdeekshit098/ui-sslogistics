import { statusLabel } from "@/lib/statusLabels";
import type { BadgeProps } from "@ui/components/badge";
import type { CalendarDay, CalendarInstallment } from "./loansPage.types";

/** Whole days from `from` to `to`, both YYYY-MM-DD. */
function daysBetween(from: string, to: string): number {
  const at = (d: string) => {
    const [y, m, day] = d.slice(0, 10).split("-").map(Number);
    return Date.UTC(y, m - 1, day);
  };
  return Math.round((at(to) - at(from)) / 86_400_000);
}

/**
 * The cells of a month grid starting on Sunday: `null` for the blanks before
 * the 1st, then each date as YYYY-MM-DD.
 */
export function monthCells(monthStart: string): (string | null)[] {
  const [y, m] = monthStart.slice(0, 7).split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: first }, () => null);
  for (let d = 1; d <= count; d += 1) {
    cells.push(`${monthStart.slice(0, 7)}-${String(d).padStart(2, "0")}`);
  }
  return cells;
}

export type DayMark = "overdue" | "soon" | "due" | null;

/** The dot under a date: red when something is overdue, amber within three days, grey otherwise. */
export function dayMark(day: CalendarDay | undefined, today: string): DayMark {
  if (!day || day.installments.length === 0) return null;
  if (day.is_overdue) return "overdue";
  const n = daysBetween(today, day.date);
  if (n >= 0 && n <= 3) return "soon";
  return "due";
}

/** The badge beside an EMI in the month's list, or null when its date says enough. */
export function emiBadge(
  installment: CalendarInstallment,
  day: Pick<CalendarDay, "date" | "is_overdue">,
  today: string,
): { label: string; variant: NonNullable<BadgeProps["variant"]> } | null {
  if (installment.status === "PAID") return statusLabel("emi", "paid", { phone: true });
  if (installment.status === "WAIVED") return statusLabel("emi", "waived", { phone: true });
  if (installment.status === "BOUNCED") return statusLabel("emi", "bounced", { phone: true });
  if (day.is_overdue || installment.status === "OVERDUE") return statusLabel("emi", "overdue", { phone: true });
  if (installment.status === "PARTIAL") return statusLabel("emi", "part_paid", { phone: true });
  const n = daysBetween(today, day.date);
  if (n === 0) return { label: "Today", variant: "warning-subtle" };
  if (n === 1) return { label: "Tomorrow", variant: "warning-subtle" };
  return null;
}
