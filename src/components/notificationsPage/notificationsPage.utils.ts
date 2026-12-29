import type { NotificationItem } from "@/hooks/useNotifications";
import type { AttentionItem } from "@/services/attention";
import { isReminder } from "@/app/api/notifications/notifications.types";
import { notificationGroup, notificationKind, notificationWhen, type NotificationKind } from "@/components/notificationBell/notificationPhone.utils";
import { formatCurrency } from "@ui/utils/formatCurrency";
import { plateText } from "@ui/utils/spacedPlate";
import type { Tone } from "@ui/styles/tone";

const parts = (...words: (string | null | undefined)[]) => words.filter(Boolean).join(" · ");

/** "10 Dec": a date-only string, never shifted by the time zone. */
function shortDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
}

export interface LiveRow {
  id: string;
  title: string;
  line: string;
  days: number;
  tone: Tone;
  href: string;
  /** The job itself, one tap away: only on late rows. */
  action: { label: string; href: string } | null;
}

/** One late or coming thing as a row. Its tap opens the loan, the paper or the trip. */
export function liveRow(item: AttentionItem, late: boolean): LiveRow {
  switch (item.kind) {
    case "emi":
      return {
        id: `emi-${item.id}`,
        title: `EMI ${formatCurrency(item.amount)}`,
        line: parts(item.lender, item.vehicle_number && plateText(item.vehicle_number)),
        days: item.days,
        tone: late ? "danger" : "warning",
        href: `/admin/loans/${item.loan_id}`,
        action: late ? { label: "Mark paid", href: `/admin/loans/${item.loan_id}?pay=${item.id}` } : null,
      };
    case "paper": {
      const href = `/admin/vehicles/${item.vehicle_id}?paper=${item.paper}`;
      return {
        id: `paper-${item.vehicle_id}-${item.paper}`,
        title: `${item.name} ${late ? "ended" : "ends"}`,
        line: plateText(item.vehicle_number),
        days: item.days,
        tone: late ? "danger" : "warning",
        href,
        action: late ? { label: "Renew", href: `${href}&renew=1` } : null,
      };
    }
    case "trip":
      return {
        id: `trip-${item.id}`,
        title: `Trip to ${item.to_location}`,
        line: parts(item.customer_name, `from ${item.from_location}`),
        days: item.days,
        tone: "primary",
        href: `/admin/trip-bookings?booking_id=${item.id}`,
        action: null,
      };
  }
}

/** Under "All caught up": "Next: EMI ₹67,450 on 10 Dec". */
export function nextWords(item: AttentionItem | null): string {
  if (!item) return "Nothing is due soon.";
  const what =
    item.kind === "emi" ? `EMI ${formatCurrency(item.amount)}` : item.kind === "trip" ? `Trip to ${item.to_location}` : `${plateText(item.vehicle_number)} ${item.name === "FC" ? "FC" : item.name.toLowerCase()}`;
  return `Next: ${what} on ${shortDate(item.date)}`;
}

export interface NewsRow {
  id: number;
  /** Every saved notification behind the row: opening it marks them all read. */
  unreadIds: number[];
  kind: NotificationKind;
  /** The person who did it; their initials start the row. */
  who: string | null;
  text: string;
  /** An alert's own second sentence, when it is not a person's doing. */
  body: string | null;
  line: string;
  unread: boolean;
  href: string | null;
}

interface Deed {
  who: string;
  /** The vehicle's number as stored. */
  vehicle: string | null;
  litres: number | null;
}

const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);

/** The words of alerts saved before the person and the vehicle were kept beside them. */
const OLD_BODY: Partial<Record<string, RegExp>> = {
  diesel_record_created: /^(.+) logged a diesel fill for vehicle (.+)$/,
  vehicle_created: /^(.+) added vehicle (.+)$/,
  vehicle_updated: /^(.+) updated vehicle (.+)$/,
  vehicle_deleted: /^(.+) deleted vehicle (.+)$/,
};

/** Who did what to which vehicle; null for an alert that is not a person's doing, or whose words are unknown. */
export function deedOf(n: NotificationItem): Deed | null {
  if (!(n.type in OLD_BODY)) return null;
  const meta = n.metadata ?? {};
  const who = text(meta.actor);
  if (who) return { who, vehicle: text(meta.vehicle_number), litres: typeof meta.litres === "number" ? meta.litres : null };
  const old = OLD_BODY[n.type]?.exec(n.body ?? "");
  return old ? { who: old[1], vehicle: old[2], litres: null } : null;
}

const DID: Record<string, string> = { vehicle_created: "added", vehicle_updated: "changed", vehicle_deleted: "deleted" };

function deedWords(type: string, deeds: Deed[]): string {
  if (type === "diesel_record_created") {
    if (deeds.length > 1) return `added diesel ${deeds.length} times`;
    return deeds[0].litres === null ? "added diesel" : `added ${deeds[0].litres.toLocaleString("en-IN", { maximumFractionDigits: 2 })} L`;
  }
  const vehicles = new Set(deeds.map((d) => d.vehicle));
  return `${DID[type]} ${vehicles.size > 1 ? `${vehicles.size} vehicles` : "a vehicle"}`;
}

/** What a tap opens: the one thing a row is about, or its list when it is about several. */
function newsHref(items: NotificationItem[]): string | null {
  const { type, metadata, link_path } = items[0];
  const vehicles = new Set(items.map((n) => String(n.metadata?.vehicle_id ?? "")));
  const id = Number(metadata?.vehicle_id);
  const one = vehicles.size === 1 && Number.isInteger(id) && id > 0;
  if (type === "vehicle_deleted") return null;
  if (type === "vehicle_created" || type === "vehicle_updated") return one ? `/admin/vehicles/${id}` : "/admin/vehicles";
  if (type === "diesel_record_created") return one ? `/admin/diesel-records?vehicle_id=${id}` : (items.length === 1 && link_path) || "/admin/diesel-records";
  return link_path;
}

/**
 * Saved notifications as rows, newest first: the same person doing the same
 * thing on the same day is one row. Reminders are left out; the page shows
 * those things live.
 */
export function newsRows(items: NotificationItem[], today: string): { today: NewsRow[]; earlier: NewsRow[] } {
  const groups = new Map<string, { items: NotificationItem[]; deeds: Deed[] }>();
  for (const n of items) {
    if (isReminder(n.type)) continue;
    const deed = deedOf(n);
    const day = new Date(n.created_at).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    const key = deed ? `${n.type}|${n.metadata?.actor_id ?? deed.who}|${day}` : `#${n.id}`;
    const group = groups.get(key) ?? { items: [], deeds: [] };
    group.items.push(n);
    if (deed) group.deeds.push(deed);
    groups.set(key, group);
  }

  const rows = { today: [] as NewsRow[], earlier: [] as NewsRow[] };
  for (const { items: same, deeds } of groups.values()) {
    const first = same[0];
    const when = notificationWhen(first.created_at, today);
    const plates = [...new Set(deeds.map((d) => d.vehicle).filter((v): v is string => !!v))].map(plateText);
    const row: NewsRow = {
      id: first.id,
      unreadIds: same.filter((n) => !n.read_at).map((n) => n.id),
      kind: notificationKind(first.type),
      who: deeds[0]?.who ?? null,
      text: deeds.length > 0 ? deedWords(first.type, deeds) : first.title,
      body: deeds.length > 0 ? null : first.body || null,
      line: deeds.length > 0 ? parts(plates.length > 1 ? `${plates[0]} and ${plates.length - 1} more` : plates[0], when) : when,
      unread: same.some((n) => !n.read_at),
      href: newsHref(same),
    };
    rows[notificationGroup(first.created_at, today) === "Today" ? "today" : "earlier"].push(row);
  }
  return rows;
}
