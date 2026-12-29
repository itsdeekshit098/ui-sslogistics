import { beforeEach, describe, expect, it, vi } from "vitest";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { replaceLateAlertWithPaid } from "@/lib/emiPaidAlert";

const sendWebPush = vi.hoisted(() => vi.fn());
vi.mock("@/lib/webPush", async (original) => ({ ...(await original<object>()), sendWebPush }));

const keys = { p256dh: "B".repeat(87), auth: "a".repeat(22) };
const phone = (id: number, user_id: string, endpoint: string) => ({ id, user_id, token: JSON.stringify({ endpoint, keys }) });
const ANDROID = phone(1, "u1", "https://fcm.googleapis.com/fcm/send/abc");
const IPHONE = phone(2, "u1", "https://web.push.apple.com/QABC");
const tables = (more: object = {}) => ({
  notifications: { data: [{ user_id: "u1" }, { user_id: "u1" }], error: null },
  loan_installment_state: { data: { amount_due: 41300, status: "PAID" }, error: null },
  loans: { data: { lenders: { name: "Shriram Finance" }, vehicles: { vehicle_number: "TS08UA7733" } }, error: null },
  device_push_tokens: { data: [ANDROID, IPHONE], error: null },
  notification_settings: { data: [], error: null },
  ...more,
});

beforeEach(() => sendWebPush.mockReset());

describe("an EMI that had a late alert is paid", () => {
  it("puts a silent 'paid' in its place, on phones that are not Apple's", async () => {
    mockSupabaseAdmin(tables());
    await replaceLateAlertWithPaid(9, 5);
    const [phones, message] = sendWebPush.mock.calls[0];
    expect(phones).toEqual([ANDROID]);
    expect({ ...message("u1"), body: message("u1").body.replaceAll("\u00a0", " ") }).toEqual({ title: "EMI ₹41,300 is paid", body: "Shriram Finance · TS 08 UA 7733", linkPath: "/admin/loans/9", kind: "paid", tag: "emi-5", silent: true });
  });

  it("hides the amount for a person who asked", async () => {
    mockSupabaseAdmin(tables({ notification_settings: { data: [{ user_id: "u1", coming_up: true, others: false, show_amounts: false }], error: null } }));
    await replaceLateAlertWithPaid(9, 5);
    expect(sendWebPush.mock.calls[0][1]("u1").title).toBe("An EMI is paid");
  });

  it.each([
    ["it never had a late alert", { notifications: { data: [], error: null } }],
    ["it is only part paid", { loan_installment_state: { data: { amount_due: 41300, status: "PARTIAL" }, error: null } }],
    ["only an iPhone had the alert", { device_push_tokens: { data: [IPHONE], error: null } }],
    ["the database fails", { notifications: { data: null, error: { message: "down" } } }],
  ])("sends nothing when %s", async (_name, more) => {
    mockSupabaseAdmin(tables(more));
    await expect(replaceLateAlertWithPaid(9, 5)).resolves.toBeUndefined();
    expect(sendWebPush).not.toHaveBeenCalled();
  });
});
