import type { BadgeProps } from "@ui/components/badge";
import type { Vehicle } from "./vehiclesPage.types";
import { formatDayMonth as dayMonth } from "@/lib/format";
import { getOwnerTypeLabel, getVehicleTypeLabel } from "./vehiclesPage.utils";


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
