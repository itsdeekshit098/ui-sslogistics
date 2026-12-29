/**
 * Deciding, without sending anything: what was already sent, and which alerts
 * one person's phone gets this morning.
 */

/** Before a person changes anything; src/lib/alertSettings.ts has the same. */
const DEFAULT_SETTINGS = { coming_up: true, others: false, show_amounts: true };

const TYPES = ["loan_emi_due", "loan_emi_overdue", "loan_emi_auto_settled", "loan_nearing_closure", "document_expiring", "trip_booking_reminder"];

/** Lines a list shows before "and 3 more": a phone cuts a longer one off. */
const MAX_LINES = 5;

/** What a reminder is about and which day it is for, from its type and saved metadata. */
function keyOf(type, metadata) {
  const m = metadata || {};
  const id = {
    loan_emi_due: m.installment_id,
    loan_emi_overdue: `${m.installment_id}|${m.checkpoint}`,
    loan_emi_auto_settled: m.installment_id,
    loan_nearing_closure: m.loan_id,
    document_expiring: `${m.vehicle_id}|${m.doc_type}|${m.threshold_days}`,
    trip_booking_reminder: `${m.booking_id}|${m.days_until}`,
  }[type];
  return `${type}|${id}`;
}

const dateOf = (metadata) => metadata?.due_date ?? metadata?.end_date ?? metadata?.start_date ?? metadata?.final_due_date ?? null;

/**
 * The things not sent yet. A paper renewed or a trip moved to another day is a
 * new thing; a row saved before dates were kept matches whatever the date.
 */
function notSentYet(things, saved) {
  const sent = new Map();
  for (const row of saved) {
    const key = keyOf(row.type, row.metadata);
    if (!sent.has(key)) sent.set(key, new Set());
    sent.get(key).add(dateOf(row.metadata));
  }
  return things.filter((thing) => {
    const dates = sent.get(keyOf(thing.type, thing.metadata));
    return !dates || !(dates.has(null) || dates.has(dateOf(thing.metadata)));
  });
}

/**
 * One person's alerts, in the order to send them: the morning list first, so
 * what is late lands on top. `things` are those the person's role may see.
 */
function planAlerts(things, settings = DEFAULT_SETTINGS) {
  const amounts = settings.show_amounts;
  const wanted = things.filter((t) => t.always || settings.coming_up);
  const alert = (t) => ({
    title: amounts ? t.title : (t.quietTitle ?? t.title),
    body: t.body,
    linkPath: t.link,
    kind: t.kind,
    tag: t.tag,
    ...(t.buttons ? { buttons: t.buttons } : {}),
    ...(t.actionPath ? { actionPath: t.actionPath } : {}),
    thing: t,
  });

  const own = wanted.filter((t) => t.own).sort((a, b) => Number(a.kind === "late") - Number(b.kind === "late"));
  const rest = wanted.filter((t) => !t.own).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  if (rest.length < 2) return [...rest, ...own].map(alert);

  const lines = rest.slice(0, MAX_LINES).map((t) => (amounts ? t.line : (t.quietLine ?? t.line)));
  if (rest.length > MAX_LINES) lines.push(`and ${rest.length - MAX_LINES} more`);
  const list = {
    // An EMI that was marked paid by itself is not "coming up".
    title: `${rest.length} things ${rest.some((t) => t.news) ? "this morning" : "coming up"}`,
    body: lines.join("\n"),
    linkPath: "/admin/notifications",
    kind: "news",
    tag: "morning-list",
    buttons: "list",
    thing: null,
  };
  return [list, ...own.map(alert)];
}

module.exports = { DEFAULT_SETTINGS, TYPES, notSentYet, planAlerts };
