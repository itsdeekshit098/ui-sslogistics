import type { BadgeVariant } from "@ui/components/badge";

/** A word and its colour. */
export interface StatusLabel {
  label: string;
  variant: BadgeVariant;
}

interface StatusEntry extends StatusLabel {
  /** What the phone shows instead, where its approved design says something else. */
  phone?: Partial<StatusLabel>;
}

const red = "destructive-subtle";
const amber = "warning-subtle";
const green = "success-subtle";
const blue = "info-subtle";
const grey = "neutral-subtle";
/** The phone's grey. */
const quiet: Partial<StatusLabel> = { variant: "secondary" };

/**
 * Every status word in the app and its colour, in one place. `label` and
 * `variant` are for screens from 768px; `phone` holds what the phone shows
 * where the two differ. A word that carries a figure ("Overdue 6 days",
 * "12 days left") is still built by its own screen.
 */
export const STATUS_LABELS = {
  trip: {
    to_close: { label: "To close", variant: red, phone: { label: "Ended", variant: amber } },
    on_road: { label: "On the road", variant: green },
    upcoming: { label: "Upcoming", variant: blue, phone: { label: "Confirmed", variant: "secondary" } },
    completed: { label: "Completed", variant: green, phone: quiet },
    cancelled: { label: "Cancelled", variant: grey, phone: { variant: red } },
  },
  vehicle: {
    active: { label: "Active", variant: green },
    idle: { label: "Idle", variant: grey, phone: quiet },
    maintenance: { label: "Maintenance", variant: amber },
  },
  paper: {
    ended: { label: "Ended", variant: red, phone: { label: "Expired" } },
    ending: { label: "Ending soon", variant: amber },
    fine: { label: "Fine", variant: green, phone: { label: "Valid" } },
    missing: { label: "Not added", variant: grey, phone: { label: "Not uploaded", variant: "secondary" } },
    undated: { label: "No dates", variant: grey, phone: quiet },
  },
  emi: {
    overdue: { label: "Overdue", variant: red },
    bounced: { label: "Bounced", variant: red },
    part_paid: { label: "Part paid", variant: amber },
    next: { label: "Next", variant: blue, phone: { label: "Upcoming", variant: "secondary" } },
    coming: { label: "Coming", variant: grey, phone: { label: "Upcoming", variant: "secondary" } },
    paid: { label: "Paid", variant: green },
    waived: { label: "Waived", variant: grey, phone: quiet },
    stopped: { label: "Stopped", variant: grey, phone: { variant: "outline" } },
  },
  loan: {
    active: { label: "Active", variant: green },
    closed: { label: "Closed", variant: grey, phone: quiet },
    foreclosed: { label: "Foreclosed", variant: grey, phone: quiet },
    defaulted: { label: "Defaulted", variant: red, phone: quiet },
  },
  funding: {
    open: { label: "Open", variant: green },
    settled: { label: "Settled", variant: grey, phone: quiet },
  },
  salary: {
    to_pay: { label: "To pay", variant: red, phone: { variant: amber } },
    paid: { label: "Paid", variant: green },
  },
  repair: {
    open: { label: "Open", variant: amber },
    fixed: { label: "Fixed", variant: green },
  },
  warranty: {
    active: { label: "Active", variant: green },
    ending: { label: "Ending soon", variant: amber },
    ended: { label: "Ended", variant: red, phone: { label: "Expired" } },
  },
  person: {
    active: { label: "Active", variant: green },
    inactive: { label: "Not active", variant: grey, phone: quiet },
    blocked: { label: "Blocked", variant: red, phone: { label: "Banned" } },
  },
} as const satisfies Record<string, Record<string, StatusEntry>>;

export type StatusKind = keyof typeof STATUS_LABELS;

/** The word and colour for a status: `statusLabel("repair", "fixed")`, or the phone's with `phone: true`. */
export function statusLabel<K extends StatusKind>(
  kind: K,
  state: keyof (typeof STATUS_LABELS)[K],
  { phone = false }: { phone?: boolean } = {},
): StatusLabel {
  const entry = STATUS_LABELS[kind][state] as StatusEntry;
  const base = { label: entry.label, variant: entry.variant };
  return phone ? { ...base, ...entry.phone } : base;
}
