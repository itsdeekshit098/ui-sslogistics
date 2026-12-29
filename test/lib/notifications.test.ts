import { beforeEach, describe, expect, it, vi } from "vitest";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { sendPushToUsers } from "@/lib/notifications";

const sendWebPush = vi.hoisted(() => vi.fn());
vi.mock("@/lib/webPush", () => ({ sendWebPush }));

const phones = { data: ["a", "b", "c"].map((user_id, id) => ({ id, user_id, token: user_id, platform: "web" })), error: null };
const send = () => sendPushToUsers(["a", "b", "c"], { title: "Srinivas added 120 L", body: "TS 09 UB 4521 · ₹11,484", bodyWithoutAmounts: "TS 09 UB 4521", data: { linkPath: "/x" } });

beforeEach(() => sendWebPush.mockReset());

describe("what others did, on website phones", () => {
  it("goes only to people who asked for it, without the amount for those who hide it", async () => {
    mockSupabaseAdmin({
      device_push_tokens: phones,
      notification_settings: {
        data: [
          { user_id: "a", coming_up: true, others: true, show_amounts: true },
          { user_id: "b", coming_up: true, others: true, show_amounts: false },
        ],
        error: null,
      },
    });
    await send();
    const [to, message] = sendWebPush.mock.calls[0];
    expect(to.map((p: { user_id: string }) => p.user_id)).toEqual(["a", "b"]);
    expect(message("a")).toMatchObject({ body: "TS 09 UB 4521 · ₹11,484", kind: "news", linkPath: "/x" });
    expect(message("b").body).toBe("TS 09 UB 4521");
  });

  it.each([["PGRST205"], ["57014"]])("goes to nobody when the settings answer %s", async (code) => {
    mockSupabaseAdmin({ device_push_tokens: phones, notification_settings: { data: null, error: { code, message: "x" } } });
    await send();
    expect(sendWebPush.mock.calls[0][0]).toEqual([]);
  });
});
