import { describe, expect, it } from "vitest";
import { KIND_TONE, notificationGroup, notificationKind, notificationTone, notificationWhen } from "@/components/notificationBell/notificationPhone.utils";

const TODAY = "2026-12-04";

describe("notifications on a phone", () => {
  it("knows each type the server sends", () => {
    expect(notificationKind("loan_emi_overdue")).toBe("overdue");
    expect(KIND_TONE[notificationKind("loan_emi_overdue")]).toBe("danger");
    expect(notificationKind("loan_emi_due")).toBe("due");
    expect(notificationKind("loan_emi_auto_settled")).toBe("paid");
    expect(notificationKind("diesel_record_created")).toBe("diesel");
    expect(notificationKind("vehicle_deleted")).toBe("vehicle");
    expect(notificationKind("document_expiring")).toBe("document");
    expect(notificationKind("trip_booking_reminder")).toBe("trip");
    expect(notificationKind("something_new")).toBe("other");
  });

  it("groups by today in India, not UTC", () => {
    // 20:00 UTC on 3 Dec is 01:30 on 4 Dec in India.
    expect(notificationGroup("2026-12-03T20:00:00Z", TODAY)).toBe("Today");
    expect(notificationGroup("2026-12-03T18:00:00Z", TODAY)).toBe("Earlier");
  });

  it("gives a time for today's and a date for older ones", () => {
    expect(notificationWhen("2026-12-04T03:30:00Z", TODAY)).toBe("9:00 am");
    expect(notificationWhen("2026-11-02T03:30:00Z", TODAY)).toBe("2 Nov");
  });
});

describe("notificationTone", () => {
  it("is red for a paper that has ended and yellow for one that ends soon", () => {
    expect(notificationTone({ type: "document_expiring", title: "Insurance expired" })).toBe("danger");
    expect(notificationTone({ type: "document_expiring", title: "Fitness Certificate (FC) expiring soon" })).toBe("warning");
    expect(notificationTone({ type: "loan_emi_overdue", title: "EMI overdue" })).toBe("danger");
  });
});
