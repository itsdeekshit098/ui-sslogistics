import { describe, expect, it } from "vitest";
import { sessionUse, signedInWords, unusedWords } from "@/components/sessionsPage/sessionsDesktop.utils";

const now = Date.parse("2026-12-24T10:50:00+05:30");
const session = (lastActiveAt: string) => ({ id: "s", device: "Safari", ip: "1", createdAt: lastActiveAt, lastActiveAt });

describe("when someone signed in or was last active", () => {
  it("uses India's day, not the computer's", () => {
    expect(signedInWords("2026-12-24T10:48:00+05:30", now)).toBe("Just now");
    expect(signedInWords("2026-12-24T01:00:00+05:30", now)).toBe("Today, 1:00 am");
    expect(signedInWords("2026-12-23T23:00:00+05:30", now)).toBe("23 Dec 2026");
    expect(signedInWords(null, now)).toBe("Never");
    expect(sessionUse("2026-12-24T09:00:00+05:30", now)).toBe("active today, 9:00 am");
    expect(sessionUse("2026-08-17T09:00:00+05:30", now)).toBe("last used 17 Aug 2026");
  });

  it("points out a sign-in nobody has used for two months, by the newest of them", () => {
    expect(unusedWords({ sessions: [session("2026-08-17T09:00:00Z"), session("2026-08-12T09:00:00Z")] }, now)).toContain("Not used for 4 months");
    expect(unusedWords({ sessions: [session("2026-08-17T09:00:00Z"), session("2026-12-20T09:00:00Z")] }, now)).toBeNull();
    expect(unusedWords({ sessions: [] }, now)).toBeNull();
  });
});
