import type { BadgeProps } from "@ui/components/badge";
import { formatDate, formatDayMonth } from "@/lib/format";
import type { WarrantyItem } from "./warrantyPage.types";

function daysBetween(from: string, to: string): number {
  const at = (d: string) => {
    const [y, m, day] = d.slice(0, 10).split("-").map(Number);
    return Date.UTC(y, m - 1, day);
  };
  return Math.round((at(to) - at(from)) / 86_400_000);
}

/** A date without its year when it falls in this year. */
function shortDate(date: string, today: string): string {
  return date.slice(0, 4) === today.slice(0, 4) ? formatDayMonth(date) : formatDate(date);
}

/** "Till 13 Dec", "Ends 13 Dec" when it ends soon, or "Ended 30 Oct" once it has run out. */
export function coverLine(item: Pick<WarrantyItem, "warranty_expiry" | "warranty_status">, today: string): string {
  const when = shortDate(item.warranty_expiry, today);
  if (item.warranty_status === "expired") return `Ended ${when}`;
  return item.warranty_status === "expiring_soon" ? `Ends ${when}` : `Till ${when}`;
}

/** The badge on a part: days left when it is ending soon, Expired, or Active. */
export function warrantyBadge(
  item: Pick<WarrantyItem, "warranty_expiry" | "warranty_status">,
  today: string,
): { label: string; variant: NonNullable<BadgeProps["variant"]> } {
  if (item.warranty_status === "expired") return { label: "Expired", variant: "destructive-subtle" };
  if (item.warranty_status === "expiring_soon") {
    const left = Math.max(0, daysBetween(today, item.warranty_expiry));
    const label = left === 0 ? "Ends today" : left === 1 ? "1 day left" : `${left} days left`;
    return { label, variant: "warning-subtle" };
  }
  return { label: "Active", variant: "success-subtle" };
}
