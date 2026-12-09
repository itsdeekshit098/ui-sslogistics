import {
  AXLE_TYPES,
  CONTAINER_BODY_TYPES,
  CONTAINER_LENGTHS,
  TRUCK_TYPES,
  VEHICLE_TYPES,
} from "@/components/vehiclesPage/vehiclesPage.types";
import type { ClientDeployment } from "./clientsPage.types";

// Deployment specs reuse the vehicles module's enums and labels, so a
// 43-seater bus or a 32ft closed container reads identically on a client page
// and on the vehicles page.

function labelFrom(
  options: readonly { value: string; label: string }[],
  value: string | null,
): string | null {
  if (!value) return null;
  return options.find((o) => o.value === value)?.label ?? value;
}

export function getVehicleTypeLabel(value: string): string {
  return labelFrom(VEHICLE_TYPES, value) ?? value;
}

/**
 * One-line description of what a deployment actually is, with the sub-fields
 * that matter for that type — "Bus · 43-seater", "Container · 32 ft · Closed".
 */
export function describeDeployment(deployment: ClientDeployment): string {
  const parts: string[] = [getVehicleTypeLabel(deployment.vehicle_type)];

  if (deployment.seating_capacity) {
    parts.push(`${deployment.seating_capacity}-seater`);
  }
  const truck = labelFrom(TRUCK_TYPES, deployment.truck_type);
  if (truck) parts.push(truck);

  const length = labelFrom(CONTAINER_LENGTHS, deployment.container_length);
  if (length) parts.push(length);

  const bodyType = labelFrom(CONTAINER_BODY_TYPES, deployment.container_body_type);
  if (bodyType) parts.push(bodyType);

  const axle = labelFrom(AXLE_TYPES, deployment.axle_type);
  if (axle) parts.push(axle);

  return parts.join(" · ");
}

/** "4 × Bus · 2 × Container" — the fleet mix as one readable line. */
export function describeFleetMix(mix: Record<string, number>): string {
  const entries = Object.entries(mix).filter(([, count]) => count > 0);
  if (entries.length === 0) return "";
  return entries
    .sort(([, a], [, b]) => b - a)
    .map(([type, count]) => `${count} × ${getVehicleTypeLabel(type)}`)
    .join(" · ");
}

/**
 * How a client's position reads: money owed to us, money held on their
 * account, or square. Keeps the negative-outstanding case from ever surfacing
 * as a confusing minus sign.
 */
export function balanceTone(outstanding: number, advance: number): {
  label: string;
  tone: "owed" | "advance" | "clear";
} {
  if (advance > 0) return { label: "Advance", tone: "advance" };
  if (outstanding > 0) return { label: "Outstanding", tone: "owed" };
  return { label: "Settled", tone: "clear" };
}

/** Under a client on a phone: their town, then when they last paid ("last paid 20 Nov", "no payment yet"). */
export function clientPaidLine(
  client: { location: string | null; balance: { last_payment_date: string | null; outstanding: number } },
  today: string,
): string {
  const paid = client.balance.last_payment_date;
  let when: string;
  if (!paid) when = "no payment yet";
  else {
    const date = new Date(`${paid.slice(0, 10)}T00:00:00Z`);
    const sameYear = paid.slice(0, 4) === today.slice(0, 4);
    const day = date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      ...(sameYear ? {} : { year: "numeric" }),
      timeZone: "UTC",
    });
    when = `${client.balance.outstanding > 0.004 ? "last paid" : "paid"} ${day}`;
  }
  return [client.location?.trim(), when].filter(Boolean).join(" · ");
}

/** Whole days from one YYYY-MM-DD to another. */
function daysFrom(from: string, to: string): number {
  const at = (d: string) => {
    const [y, m, day] = d.slice(0, 10).split("-").map(Number);
    return Date.UTC(y, m - 1, day);
  };
  return Math.round((at(to) - at(from)) / 86_400_000);
}

/** How long a client who owes money may go without paying before the row turns red. */
export const LATE_PAYER_DAYS = 45;

/**
 * The second line of a client's phone row: "Last paid 12 Oct · 57 days" in red
 * when they owe and have not paid for a while, amber "No payment yet" when
 * they owe and never paid, otherwise a quiet "Last paid 14 Nov".
 */
export function clientPaymentLine(
  client: { balance: { last_payment_date: string | null; outstanding: number } },
  today: string,
): { content: string; tone: "danger" | "warning" | "muted" } {
  const owes = client.balance.outstanding > 0.004;
  const paid = client.balance.last_payment_date;
  if (!paid) return { content: "No payment yet", tone: owes ? "warning" : "muted" };
  const date = new Date(`${paid.slice(0, 10)}T00:00:00Z`);
  const day = date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    ...(paid.slice(0, 4) === today.slice(0, 4) ? {} : { year: "numeric" }),
    timeZone: "UTC",
  });
  const gap = daysFrom(paid, today);
  if (owes && gap > LATE_PAYER_DAYS) return { content: `Last paid ${day} · ${gap} days`, tone: "danger" };
  return { content: `Last paid ${day}`, tone: "muted" };
}
