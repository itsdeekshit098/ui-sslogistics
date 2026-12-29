import { describe, expect, it } from "vitest";
import * as words from "@/components/notificationsPage/notificationsPage.utils";
import type { NotificationItem } from "@/hooks/useNotifications";
import type { AttentionEmi, AttentionPaper, AttentionTrip } from "@/services/attention";

/** Plates are spaced so that they never break across lines; these tests read them as typed. */
const plain =
  <A extends unknown[], R>(fn: (...args: A) => R) =>
  (...args: A): R =>
    JSON.parse(JSON.stringify(fn(...args)).replaceAll("\u00a0", " "));
const [liveRow, newsRows, nextWords] = [plain(words.liveRow), plain(words.newsRows), plain(words.nextWords)];

const TODAY = "2026-12-08";
const emi: AttentionEmi = { kind: "emi", id: 5, loan_id: 9, date: "2026-12-07", days: 1, amount: 41300, lender: "Shriram Finance", vehicle_number: "TS08UA7733", bounced: false };
const paper: AttentionPaper = { kind: "paper", vehicle_id: 4, paper: "insurance", name: "Insurance", date: "2026-12-14", days: 6, vehicle_number: "TS09UB4521" };
const trip: AttentionTrip = { kind: "trip", id: 3, date: "2026-12-12", days: 4, from_location: "Kukatpally", to_location: "Tirupati", customer_name: "Anitha Rao", vehicle_number: null };

let id = 0;
const n = (type: string, more: Partial<NotificationItem> = {}): NotificationItem => ({
  id: ++id,
  type,
  title: "Title",
  body: "Body",
  link_path: null,
  metadata: {},
  read_at: null,
  created_at: "2026-12-08T03:40:00Z",
  ...more,
});
const by = (who: string, plate: string, vehicle_id: number, more: object = {}) => ({ metadata: { actor: who, actor_id: who, vehicle_number: plate, vehicle_id, ...more } });

describe("late and coming up", () => {
  it("offers the job on a late row only", () => {
    expect(liveRow(emi, true)).toMatchObject({ title: "EMI ₹41,300", line: "Shriram Finance · TS 08 UA 7733", tone: "danger", href: "/admin/loans/9", action: { label: "Mark paid", href: "/admin/loans/9?pay=5" } });
    expect(liveRow(emi, false)).toMatchObject({ tone: "warning", action: null });
    expect(liveRow(paper, true)).toMatchObject({ title: "Insurance ended", action: { label: "Renew", href: "/admin/vehicles/4?paper=insurance&renew=1" } });
    expect(liveRow(paper, false)).toMatchObject({ title: "Insurance ends", line: "TS 09 UB 4521", href: "/admin/vehicles/4?paper=insurance" });
    expect(liveRow(trip, false)).toMatchObject({ title: "Trip to Tirupati", line: "Anitha Rao · from Kukatpally", tone: "primary", href: "/admin/trip-bookings?booking_id=3" });
  });

  it("names the next thing when nothing waits", () => {
    expect(nextWords({ ...emi, amount: 67450, date: "2026-12-10" })).toBe("Next: EMI ₹67,450 on 10 Dec");
    expect(nextWords(paper)).toBe("Next: TS 09 UB 4521 insurance on 14 Dec");
    expect(nextWords(null)).toBe("Nothing is due soon.");
  });
});

describe("today and earlier", () => {
  it("leaves out the reminders, which show live above", () => {
    const rows = newsRows(["loan_emi_due", "loan_emi_overdue", "document_expiring", "trip_booking_reminder", "loan_emi_auto_settled"].map((t) => n(t)), TODAY);
    expect(rows.today).toHaveLength(1);
    expect(rows.today[0]).toMatchObject({ kind: "paid", text: "Title", body: "Body" });
  });

  it("splits by the day in India", () => {
    const rows = newsRows([n("other", { created_at: "2026-12-07T18:31:00Z" }), n("other", { created_at: "2026-12-07T18:29:00Z" })], TODAY);
    expect([rows.today.length, rows.earlier.length]).toEqual([1, 1]);
  });

  it("makes one row of the same person doing the same thing on the same day", () => {
    const items = [
      n("vehicle_updated", { ...by("Ramesh", "TS07FK3310", 1), created_at: "2026-12-08T02:55:00Z" }),
      n("vehicle_updated", { ...by("Ramesh", "TS07FK3311", 2), read_at: "2026-12-08T03:00:00Z" }),
      n("vehicle_updated", by("Ramesh", "TS07FK3312", 3)),
      n("vehicle_updated", by("Srinivas", "TS07FK3310", 1)),
      n("vehicle_updated", { ...by("Ramesh", "TS07FK3310", 1), created_at: "2026-12-06T03:40:00Z" }),
    ];
    const { today, earlier } = newsRows(items, TODAY);
    expect(today.map((r) => `${r.who} ${r.text}`)).toEqual(["Ramesh changed 3 vehicles", "Srinivas changed a vehicle"]);
    expect(today[0]).toMatchObject({ line: "TS 07 FK 3310 and 2 more · 8:25 am", unread: true, unreadIds: [items[0].id, items[2].id], href: "/admin/vehicles" });
    expect(today[1].href).toBe("/admin/vehicles/1");
    expect(earlier).toHaveLength(1);
  });

  it("says how much diesel, or how many times", () => {
    const one = n("diesel_record_created", by("Srinivas Goud", "TS09UB4521", 5, { litres: 120 }));
    expect(newsRows([one], TODAY).today[0]).toMatchObject({ who: "Srinivas Goud", text: "added 120 L", line: "TS 09 UB 4521 · 9:10 am", href: "/admin/diesel-records?vehicle_id=5" });
    expect(newsRows([one, { ...one, id: 99 }], TODAY).today[0].text).toBe("added diesel 2 times");
  });

  it("still reads the old words, and an alert it does not know", () => {
    const { today } = newsRows(
      [
        n("diesel_record_created", { title: "New diesel record", body: "Srinivas Goud logged a diesel fill for vehicle TS09UB4521", metadata: { vehicle_id: 5 } }),
        n("vehicle_updated", { title: "Vehicle updated", body: "Ramesh updated vehicle TS07FK3310", metadata: { vehicle_id: 7 }, link_path: "/admin/vehicles?vehicle_id=7" }),
        n("vehicle_deleted", { title: "Vehicle deleted", body: "Ramesh deleted vehicle TS07FK3310", metadata: { vehicle_id: 7 } }),
        n("vehicle_updated", { title: "Vehicle updated", body: "Something else", link_path: null }),
      ],
      TODAY,
    );
    expect(today.map((r) => [r.who, r.text, r.href])).toEqual([
      ["Srinivas Goud", "added diesel", "/admin/diesel-records?vehicle_id=5"],
      ["Ramesh", "changed a vehicle", "/admin/vehicles/7"],
      ["Ramesh", "deleted a vehicle", null],
      [null, "Vehicle updated", "/admin/vehicles"],
    ]);
  });
});
