/* eslint-disable @typescript-eslint/no-require-imports */
// The 8:30 am job (.github/workflows/morning-alerts.yml). It settles EMIs whose
// day has passed (decision 0001), asks the three checks what people should be
// told, saves one notification per person for each thing, and only then sends:
// each person gets what is late, ends today or is due tomorrow as its own
// alert, and everything else as one list. See decision 0049.
//
// One check failing never stops the others; the job still ends in error, so the
// failure shows on GitHub. Running it again the same day sends nothing twice:
// what was saved is what was sent.
//
// The Flutter app's phones get each thing as its own alert, as they always did.
const { autoSettleOverdueEmis, checkLoans } = require("./check-loan-emis");
const { checkPapers } = require("./check-document-expiry");
const { checkTrips } = require("./check-trip-bookings");
const { todayInIndia } = require("./lib/days");
const { DEFAULT_SETTINGS, TYPES, notSentYet, planAlerts } = require("./lib/morningPlan");
const { sendFlutterPush } = require("./lib/flutterPush");
const { sendWebPush } = require("./lib/webPush");

// Kept longer than the longest wait between two alerts about one thing (a paper
// at 30 days, then at 7), or the job would forget and send the first one again.
const RETENTION_DAYS = 60;
const PAGE = 1000;

/** Each user's role, from auth: it is not a column anywhere. */
async function loadRoles(supabase) {
  const roles = new Map();
  for (let page = 1; ; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw new Error(`Failed to list users: ${error.message}`);
    const users = data.users || [];
    for (const u of users) if (u.app_metadata?.role) roles.set(u.id, u.app_metadata.role);
    if (users.length < 200) return roles;
  }
}

async function loadSaved(supabase) {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase.from("notifications").select("id, type, metadata").in("type", TYPES).order("id").range(from, from + PAGE - 1);
    // Not knowing what was sent, send nothing rather than everything twice.
    if (error) throw new Error(`Failed to read what was already sent: ${error.message}`);
    rows.push(...(data || []));
    if ((data || []).length < PAGE) return rows;
  }
}

/** Until sql/60 is applied, everyone has the defaults. Unreadable: send, but show no amounts. */
async function loadSettings(supabase, userIds) {
  const { data, error } = await supabase.from("notification_settings").select("user_id, coming_up, others, show_amounts").in("user_id", userIds);
  if (error && error.code !== "PGRST205" && error.code !== "42P01") {
    console.error("Failed to read alert settings:", error.message);
    return () => ({ ...DEFAULT_SETTINGS, show_amounts: false });
  }
  const byUser = new Map((data || []).map((row) => [row.user_id, row]));
  return (userId) => byUser.get(userId) ?? DEFAULT_SETTINGS;
}

/** Saves each thing for everyone it is for. Returns the things with each person's row id, or throws with none saved. */
async function save(supabase, things, roles) {
  const rows = [];
  for (const thing of things) {
    thing.rowIds = new Map();
    for (const [userId, role] of roles) {
      if (!thing.roles.includes(role)) continue;
      rows.push({ user_id: userId, type: thing.type, title: thing.title, body: thing.body, link_path: thing.link, metadata: thing.metadata });
    }
  }
  if (rows.length === 0) return;
  const { data, error } = await supabase.from("notifications").insert(rows).select("id, user_id, type, metadata");
  if (error) throw new Error(`Failed to save notifications: ${error.message}`);
  // One group has one thing per tag, so type and tag-making ids find it again.
  const byKey = new Map(things.map((t) => [`${t.type}|${JSON.stringify(ids(t.metadata))}`, t]));
  for (const row of data || []) byKey.get(`${row.type}|${JSON.stringify(ids(row.metadata))}`)?.rowIds.set(row.user_id, row.id);
}

const ids = (m) => [m.installment_id ?? null, m.loan_id ?? null, m.vehicle_id ?? null, m.doc_type ?? null, m.booking_id ?? null];

async function send(supabase, things, roles) {
  const userIds = [...roles.keys()].filter((id) => things.some((t) => t.rowIds.has(id)));
  if (userIds.length === 0) return;
  const { data: tokens, error } = await supabase.from("device_push_tokens").select("id, token, user_id, platform").in("user_id", userIds);
  if (error) throw new Error(`Failed to load phones: ${error.message}`);
  const settingsOf = await loadSettings(supabase, userIds);

  await Promise.all(
    userIds.map(async (userId) => {
      const phones = (tokens || []).filter((t) => t.platform === "web" && t.user_id === userId);
      if (phones.length === 0) return;
      const mine = things.filter((t) => t.rowIds.has(userId));
      // One after the other: they reach the phone in this order.
      for (const { thing, ...message } of planAlerts(mine, settingsOf(userId))) {
        await sendWebPush(supabase, phones, { ...message, ...(thing ? { notificationId: String(thing.rowIds.get(userId)) } : {}) });
      }
    }),
  );

  for (const thing of things) {
    const flutter = (tokens || []).filter((t) => t.platform !== "web" && thing.rowIds.has(t.user_id));
    await sendFlutterPush(supabase, flutter.map((t) => t.token), { title: thing.title, body: thing.body, data: { type: thing.type, linkPath: thing.link, ...thing.metadata } });
  }
}

/** Returns what failed, in words; empty when all went well. */
async function run(supabase, today = todayInIndia()) {
  const failures = [];
  const attempt = async (what, work, otherwise) => {
    try {
      return await work();
    } catch (err) {
      console.error(`${what}: ${err.message}`);
      failures.push(what);
      return otherwise;
    }
  };

  const roles = await attempt("Users", () => loadRoles(supabase), null);
  if (!roles) return failures;
  const has = (...wanted) => [...roles.values()].some((role) => wanted.includes(role));

  // Loans first: an EMI settled here is not also late.
  const settled = [];
  let loans = [];
  if (has("admin", "superadmin")) {
    const count = await attempt("Automatic EMI payments", () => autoSettleOverdueEmis(supabase, settled), 0);
    console.log(`${count} EMI(s) marked paid automatically.`);
    loans = await attempt("Loans", () => checkLoans(supabase, today), []);
  } else {
    console.warn("No admin or super admin: loans skipped.");
  }
  const [papers, trips] = await Promise.all([attempt("Papers", () => checkPapers(supabase, today), []), attempt("Trips", () => checkTrips(supabase, today), [])]);

  const saved = await attempt("What was already sent", () => loadSaved(supabase), null);
  // An EMI settled a moment ago can't have been told before, and tomorrow it is
  // no longer late: this is the only chance to say so.
  const fresh = saved ? notSentYet([...settled, ...loans, ...papers, ...trips], saved) : settled;
  if (saved || settled.length > 0) {
    const ready = [];
    for (const group of ["loans", "papers", "trips"]) {
      const things = fresh.filter((t) => t.group === group);
      const ok = await attempt(`Saving ${group}`, async () => {
        await save(supabase, things, roles);
        return true;
      }, false);
      if (ok) ready.push(...things);
    }
    await attempt("Sending", () => send(supabase, ready, roles), undefined);
    console.log(`${ready.length} new thing(s) to tell: ${ready.map((t) => t.type).join(", ") || "none"}.`);

    await attempt("Removing old notifications", async () => {
      const before = new Date(Date.now() - RETENTION_DAYS * 86_400_000).toISOString();
      const { error } = await supabase.from("notifications").delete().lt("created_at", before);
      if (error) throw new Error(error.message);
    });
  }
  return failures;
}

module.exports = { run };

if (require.main === module) {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error("Missing required SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY.");
    process.exit(1);
  }
  const { createClient } = require("@supabase/supabase-js");
  run(createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY))
    .then((failures) => {
      if (failures.length > 0) throw new Error(`These parts failed: ${failures.join(", ")}`);
    })
    .catch((err) => {
      console.error("morning-alerts failed:", err.message);
      process.exit(1);
    });
}
