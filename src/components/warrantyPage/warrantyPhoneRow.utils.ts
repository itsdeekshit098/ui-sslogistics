import { statusLabel } from "@/lib/statusLabels";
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
  if (item.warranty_status === "expired") return statusLabel("warranty", "ended", { phone: true });
  if (item.warranty_status === "expiring_soon") {
    const left = Math.max(0, daysBetween(today, item.warranty_expiry));
    const label = left === 0 ? "Ends today" : left === 1 ? "1 day left" : `${left} days left`;
    return { label, variant: "warning-subtle" };
  }
  return statusLabel("warranty", "active", { phone: true });
}

/** "145 days left", "Ends today" or "Ended 12 days ago". */
export function daysLeftText(item: Pick<WarrantyItem, "warranty_expiry">, today: string): string {
  const left = daysBetween(today, item.warranty_expiry);
  if (left === 0) return "Ends today";
  const days = Math.abs(left) === 1 ? "1 day" : `${Math.abs(left)} days`;
  return left > 0 ? `${days} left` : `Ended ${days} ago`;
}

/** "1 month", "12 months": the stored unit is always plural. */
export function warrantyLength(item: Pick<WarrantyItem, "warranty_duration" | "warranty_duration_unit">): string {
  const one = item.warranty_duration === 1;
  return `${item.warranty_duration} ${one ? item.warranty_duration_unit.replace(/s$/, "") : item.warranty_duration_unit}`;
}
