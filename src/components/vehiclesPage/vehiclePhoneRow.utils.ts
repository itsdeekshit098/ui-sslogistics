import type { BadgeProps } from "@ui/components/badge";
import type { Vehicle } from "./vehiclesPage.types";
import { formatDayMonth as dayMonth } from "@/lib/format";
import { getOwnerTypeLabel, getVehicleTypeLabel } from "./vehiclesPage.utils";
import { daysUntil, URGENT_DAYS } from "@/components/vehicleDetailPage/vehicleDetailPhone.utils";


interface Doc {
  name: "FC" | "Insurance";
  status: Vehicle["fc_status"];
  end: string | null | undefined;
}

const RANK = { expired: 0, expiring_soon: 1, active: 2 } as const;

/** The document that needs looking at first: expired before expiring, then the nearer end date. */
export function urgentDoc(v: Vehicle): Doc | null {
  const docs: Doc[] = [
    { name: "FC", status: v.fc_status, end: v.fc_end_date },
    { name: "Insurance", status: v.insurance_status, end: v.insurance_end_date },
  ];
  const known = docs.filter((d) => d.status && d.end);
  if (known.length === 0) return null;
  return known.sort((a, b) => RANK[a.status!] - RANK[b.status!] || a.end!.localeCompare(b.end!))[0];
}

/** The badge on a vehicle's row: its own status when it isn't running, else its documents' state. */
export function vehicleBadge(v: Vehicle): { label: string; variant: BadgeProps["variant"] } | null {
  if (v.status !== "Active") return { label: v.status === "Maintenance" ? "In repair" : v.status, variant: "secondary" };
  const doc = urgentDoc(v);
  if (!doc) return null;
  if (doc.status === "expired") return { label: `${doc.name} expired`, variant: "destructive-subtle" };
  if (doc.status === "expiring_soon") return { label: `${doc.name} soon`, variant: "warning-subtle" };
  return { label: "Valid", variant: "success-subtle" };
}

/** "Tata Signa 4825 · Truck" */
export function vehicleMakeLine(v: Vehicle): string {
  return [[v.company, v.model].filter(Boolean).join(" "), getVehicleTypeLabel(v.vehicle_type)].filter(Boolean).join(" · ");
}

/** "FC ends 16 Dec · serviced 18 Nov", or the owner when no document needs attention. */
export function vehicleStateLine(v: Vehicle): string {
  const doc = urgentDoc(v);
  const parts: string[] = [];
  if (doc && doc.status !== "active") {
    parts.push(`${doc.name} ${doc.status === "expired" ? "ended" : "ends"} ${dayMonth(doc.end!)}`);
  } else if (v.owner_type) {
    parts.push(v.owner_type === "OWN" || !v.owner_name ? getOwnerTypeLabel(v.owner_type) : `${getOwnerTypeLabel(v.owner_type)} · ${v.owner_name}`);
  }
  parts.push(v.last_service_date ? `serviced ${dayMonth(v.last_service_date)}` : "no service yet");
  return parts.join(" · ");
}

/**
 * "Bus · 45 seats · Falcon" — what the vehicle is, as the phone list shows it.
 * A model already said by the type ("Traveller" on a Tempo Traveller) is left out.
 */
export function vehicleSpecLine(v: Vehicle): string {
  const type = getVehicleTypeLabel(v.vehicle_type);
  const model = v.model || v.company || null;
  const repeats = !!model && !!type && type.toLowerCase().includes(model.trim().toLowerCase());
  return [type, v.seating_capacity ? `${v.seating_capacity} seats` : null, repeats ? null : model]
    .filter(Boolean)
    .join(" · ");
}

/**
 * The paper that needs doing, coloured by how urgent it is. Nothing when the
 * papers are fine: a quiet row means all is well. "No paper dates yet" when
 * none were entered, since that is a gap to fill.
 */
export function vehiclePapersLine(v: Vehicle, today: string): { content: string; tone: "danger" | "warning" | "muted" } | null {
  const doc = urgentDoc(v);
  if (!doc) return { content: "No paper dates yet", tone: "muted" };
  // A week or less left is red, like an expired paper.
  if (doc.status === "expired") return { content: `${doc.name} expired ${dayMonth(doc.end!)}`, tone: "danger" };
  if (doc.status === "expiring_soon")
    return { content: `${doc.name} ends ${dayMonth(doc.end!)}`, tone: daysUntil(doc.end!, today) <= URGENT_DAYS ? "danger" : "warning" };
  return null;
}

/** The status beside a vehicle's number on a phone row: only when it is not running. */
export function vehicleRowStatus(v: Vehicle): { label: string; variant: NonNullable<BadgeProps["variant"]> } | null {
  return v.status === "Active" ? null : vehicleStatusBadge(v);
}

/** The status badge on the right: running, in the workshop, or standing. */
export function vehicleStatusBadge(v: Vehicle): { label: string; variant: NonNullable<BadgeProps["variant"]> } {
  if (v.status === "Maintenance") return { label: "Maintenance", variant: "warning-subtle" };
  if (v.status === "Active") return { label: "Active", variant: "success-subtle" };
  return { label: v.status, variant: "secondary" };
}
