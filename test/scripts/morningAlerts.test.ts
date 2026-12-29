import { createRequire } from "node:module";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "@test/supabaseMock";
import { DEFAULT_ALERT_SETTINGS } from "@/lib/alertSettings";

// The whole 8:30 job against a small database in memory. Only the sending is
// replaced: what would reach each phone is what these tests read.
const require = createRequire(import.meta.url);
const sendWebPush = vi.fn();
const sendFlutterPush = vi.fn();
const stub = (path: string, exports: object) => {
  const id = require.resolve(path);
  require.cache[id] = { id, filename: id, loaded: true, exports } as unknown as NodeJS.Module;
};
stub("../../scripts/lib/webPush.js", { sendWebPush });
stub("../../scripts/lib/flutterPush.js", { sendFlutterPush });
const { run } = require("../../scripts/morning-alerts.js") as { run: (db: unknown, today?: string) => Promise<string[]> };
const { DEFAULT_SETTINGS } = require("../../scripts/lib/morningPlan.js");

type Row = Record<string, unknown>;
type Tables = Record<string, Row[]>;

const TODAY = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const day = (offset: number) => new Date(Date.parse(`${TODAY}T00:00:00Z`) + offset * 86_400_000).toISOString().slice(0, 10);
const LOAN = { id: 9, loan_type: "VEHICLE_LOAN", status: "ACTIVE", lenders: { name: "Shriram Finance" }, vehicles: { vehicle_number: "TS08UA7733" } };
const emi = (id: number, days: number, status: string, more: Row = {}): Row => ({ id, loan_id: 9, installment_no: id, due_date: day(days), amount_remaining: 41300, status, ...more });
const trip = (id: number, days: number, to = "Tirupati"): Row => ({ id, customer_name: "Anitha Rao", from_location: "Kukatpally", to_location: to, start_date: day(days), status: "confirmed", vehicles: { vehicle_number: "TS09UB4521" } });

let tables: Tables;
let broken: Set<string>;
let nextId: number;

/** Enough of the client: filters, insert, delete, and an EMI that becomes paid once a payment is saved. */
function database() {
  const from = (table: string) => {
    let rows = () => tables[table] ?? [];
    let work: () => { data: unknown; error: unknown } = () => ({ data: rows(), error: null });
    const keep = (test: (row: Row) => boolean) => {
      const before = rows;
      rows = () => before().filter(test);
      return builder;
    };
    const builder: Record<string, unknown> = {
      select: () => builder,
      order: () => builder,
      or: () => builder,
      eq: (c: string, v: unknown) => keep((r) => r[c] === v),
      is: (c: string, v: unknown) => keep((r) => (r[c] ?? null) === v),
      not: (c: string) => keep((r) => (r[c] ?? null) !== null),
      in: (c: string, v: unknown[]) => keep((r) => v.includes(r[c])),
      lt: (c: string, v: string) => keep((r) => String(r[c]) < v),
      range: (a: number, b: number) => {
        const before = rows;
        rows = () => before().slice(a, b + 1);
        return builder;
      },
      single: () => {
        const before = work;
        work = () => ({ ...before(), data: (before().data as Row[])[0] });
        return builder;
      },
      maybeSingle: () => builder,
      insert: (sent: Row | Row[]) => {
        const saved = [sent].flat().map((r) => ({ id: nextId++, created_at: new Date().toISOString(), ...r }) as Row);
        work = () => {
          (tables[table] ??= []).push(...saved.filter((r) => !tables[table]?.includes(r)));
          if (table === "loan_payments") for (const p of saved) tables.loan_installment_state.find((i) => i.id === p.installment_id)!.status = "PAID";
          return { data: saved, error: null };
        };
        return builder;
      },
      delete: () => {
        work = () => {
          const gone = rows();
          tables[table] = tables[table].filter((r) => !gone.includes(r));
          return { data: null, error: null };
        };
        return builder;
      },
      then: (done: (v: unknown) => unknown) => Promise.resolve(broken.has(table) ? { data: null, error: { message: `${table} is down` } } : work()).then(done),
    };
    return builder;
  };
  const users = [
    { id: "boss", app_metadata: { role: "superadmin" } },
    { id: "admin", app_metadata: { role: "admin" } },
    { id: "staff", app_metadata: { role: "staff" } },
    { id: "driver", app_metadata: { role: "driver" } },
  ];
  return { from, auth: { admin: { listUsers: async () => ({ data: { users }, error: null }) } } };
}

interface Sent {
  title: string;
  body: string;
  linkPath: string;
  kind: string;
  tag?: string;
  buttons?: string;
  actionPath?: string;
  notificationId?: string;
}
const sentTo = (userId: string): Sent[] => sendWebPush.mock.calls.filter(([, phones]) => phones[0].user_id === userId).map(([, , message]) => message);
const titles = (userId: string) => sentTo(userId).map((m) => m.title);

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  sendWebPush.mockReset();
  sendFlutterPush.mockReset();
  broken = new Set();
  nextId = 1;
  tables = {
    loans: [LOAN],
    loan_installment_state: [],
    loan_balances: [],
    loan_payments: [],
    activity_log: [],
    vehicles: [],
    trip_bookings: [],
    notifications: [],
    notification_settings: [],
    device_push_tokens: ["boss", "admin", "staff", "driver"].map((user_id, i) => ({ id: i, token: `web-${user_id}`, user_id, platform: "web" })),
  };
});

describe("the 8:30 job", () => {
  it("gives what is late, ends today or is tomorrow its own alert, and the rest one list", async () => {
    tables.loan_installment_state = [emi(1, -1, "BOUNCED"), emi(2, 1, "PENDING", { amount_remaining: 67450 })];
    tables.vehicles = [{ id: 4, vehicle_number: "TS09UB4521", insurance_end_date: day(0), permit_end_date: day(6), fc_end_date: day(20) }];
    tables.trip_bookings = [trip(1, 1), trip(2, 3, "Vijayawada")];
    expect(await run(database())).toEqual([]);

    expect(titles("admin")).toEqual([
      "3 things coming up",
      "EMI ₹67,450 is due tomorrow",
      "Insurance ends today",
      "Trip to Tirupati is tomorrow",
      "EMI ₹41,300 is 1 day late",
    ]);
    const [list, , paper, , late] = sentTo("admin");
    expect(list).toMatchObject({
      body: "Trip to Vijayawada · in 3 days\nTS 09 UB 4521 permit · in 6 days\nTS 09 UB 4521 FC · in 20 days",
      linkPath: "/admin/notifications",
      kind: "news",
      buttons: "list",
    });
    expect(late).toMatchObject({ body: "Shriram Finance · TS 08 UA 7733", kind: "late", tag: "emi-1", buttons: "emi", linkPath: "/admin/loans/9", actionPath: "/admin/loans/9?pay=1" });
    expect(paper).toMatchObject({ body: "TS 09 UB 4521", kind: "due", tag: "paper-4-insurance", actionPath: "/admin/vehicles/4?paper=insurance&renew=1" });
    // Each alert marks its own person's saved row read.
    expect(tables.notifications.find((n) => String(n.id) === late.notificationId)).toMatchObject({ user_id: "admin", type: "loan_emi_overdue" });
  });

  it("tells loans to admins and super admins, papers and trips to the office, and drivers nothing", async () => {
    tables.loan_installment_state = [emi(1, -1, "BOUNCED")];
    tables.trip_bookings = [trip(1, 0)];
    await run(database());
    expect(titles("boss")).toEqual(titles("admin"));
    expect(titles("admin")).toEqual(["Trip to Tirupati is today", "EMI ₹41,300 is 1 day late"]);
    expect(titles("staff")).toEqual(["Trip to Tirupati is today"]);
    expect(titles("driver")).toEqual([]);
    expect(tables.notifications.filter((n) => n.user_id === "staff").map((n) => n.type)).toEqual(["trip_booking_reminder"]);
  });

  it("sends a single thing left for the list as a normal alert", async () => {
    tables.vehicles = [{ id: 4, vehicle_number: "TS09UB4521", pollution_end_date: day(7) }];
    await run(database());
    expect(titles("staff")).toEqual(["Pollution certificate ends in 7 days"]);
  });

  it("sends nothing twice when it runs again", async () => {
    tables.loan_installment_state = [emi(1, -1, "BOUNCED"), emi(2, 1, "PENDING")];
    tables.vehicles = [{ id: 4, vehicle_number: "TS09UB4521", insurance_end_date: day(6), fc_end_date: day(1) }];
    tables.trip_bookings = [trip(1, 3)];
    await run(database());
    const [saved, sent] = [tables.notifications.length, sendWebPush.mock.calls.length];
    expect(await run(database())).toEqual([]);
    expect(tables.notifications).toHaveLength(saved);
    expect(sendWebPush).toHaveBeenCalledTimes(sent);
  });

  it("does not repeat a reminder saved before dates were kept, but tells of a renewed paper again", async () => {
    tables.vehicles = [
      { id: 4, vehicle_number: "TS09UB4521", insurance_end_date: day(1) },
      { id: 5, vehicle_number: "TS09UB4522", insurance_end_date: day(1) },
    ];
    tables.notifications = [
      { id: 900, type: "document_expiring", created_at: new Date().toISOString(), metadata: { vehicle_id: 4, doc_type: "insurance", threshold_days: 1 } },
      { id: 901, type: "document_expiring", created_at: new Date().toISOString(), metadata: { vehicle_id: 5, doc_type: "insurance", threshold_days: 1, end_date: "2025-12-01" } },
    ];
    await run(database());
    expect(sentTo("staff").map((m) => m.body)).toEqual(["TS 09 UB 4522"]);
  });

  it.each([
    ["trip_bookings", "Trips", ["EMI ₹41,300 is 1 day late"]],
    ["loan_balances", "Loans", ["Trip to Tirupati is tomorrow"]],
    ["vehicles", "Papers", ["Trip to Tirupati is tomorrow", "EMI ₹41,300 is 1 day late"]],
  ])("still sends the others when %s can't be read, and reports it", async (table, name, expected) => {
    tables.loan_installment_state = [emi(1, -1, "BOUNCED")];
    tables.trip_bookings = [trip(1, 1)];
    broken.add(table);
    expect(await run(database())).toEqual([name]);
    expect(titles("admin")).toEqual(expected);
  });

  it("sends nothing when it can't tell what was already sent", async () => {
    tables.trip_bookings = [trip(1, 1)];
    broken.add("notifications");
    expect(await run(database())).toContain("What was already sent");
    expect(sendWebPush).not.toHaveBeenCalled();
  });

  it("marks a due EMI paid as before, and says so instead of calling it late", async () => {
    tables.loan_installment_state = [emi(1, -2, "OVERDUE", { amount_remaining: 52900 })];
    await run(database());
    expect(tables.loan_payments).toEqual([expect.objectContaining({ installment_id: 1, amount: 52900, payment_method: "AUTO" })]);
    expect(tables.activity_log).toHaveLength(1);
    expect(sentTo("admin")).toEqual([
      expect.objectContaining({ title: "EMI ₹52,900 was marked paid by itself", body: "Shriram Finance · TS 08 UA 7733. Check it if you did not pay", kind: "news" }),
    ]);
  });

  it("follows each person's settings: late always comes, amounts can be hidden", async () => {
    tables.loan_installment_state = [emi(1, -1, "BOUNCED"), emi(2, 1, "PENDING")];
    tables.vehicles = [{ id: 4, vehicle_number: "TS09UB4521", insurance_end_date: day(6), fc_end_date: day(7) }];
    tables.notification_settings = [{ user_id: "admin", coming_up: false, others: false, show_amounts: false }];
    await run(database());
    expect(titles("admin")).toEqual(["An EMI is 1 day late"]);
    expect(JSON.stringify(sentTo("admin"))).not.toContain("₹");
    expect(titles("boss")).toEqual(["2 things coming up", "EMI ₹41,300 is due tomorrow", "EMI ₹41,300 is 1 day late"]);
    // Turning an alert off never hides it from the page.
    expect(tables.notifications.filter((n) => n.user_id === "admin")).toHaveLength(4);
  });

  it("shows no amounts when the settings can't be read", async () => {
    tables.loan_installment_state = [emi(1, -1, "BOUNCED")];
    broken.add("notification_settings");
    await run(database());
    expect(titles("admin")).toEqual(["An EMI is 1 day late"]);
  });

  it("sends the Flutter app each thing on its own, with the type and ids it opens by", async () => {
    tables.device_push_tokens = [{ id: 1, token: "fcm", user_id: "staff", platform: "android" }];
    tables.trip_bookings = [trip(1, 3), trip(2, 3)];
    await run(database());
    expect(sendWebPush).not.toHaveBeenCalled();
    const sent = sendFlutterPush.mock.calls.filter(([, tokens]) => tokens.length > 0).map(([, , m]) => m);
    expect(sent).toHaveLength(2);
    expect(sent[0]).toMatchObject({ title: "Trip to Tirupati is in 3 days", data: { type: "trip_booking_reminder", booking_id: 1 } });
  });

  it("keeps notifications 60 days, so a reminder is not forgotten and sent again", async () => {
    const old = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
    tables.notifications = [
      { id: 900, type: "vehicle_updated", metadata: {}, created_at: old(61) },
      { id: 901, type: "vehicle_updated", metadata: {}, created_at: old(59) },
    ];
    await run(database());
    expect(tables.notifications.map((n) => n.id)).toEqual([901]);
  });

  it("has the same default settings as the app", () => {
    expect(DEFAULT_SETTINGS).toEqual(DEFAULT_ALERT_SETTINGS);
  });
});
