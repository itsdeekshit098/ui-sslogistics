import { describe, expect, it } from "vitest";
import { deviceWords, onPhoneOnly, roleLabel, sessionLine, whenWords } from "@/components/sessionsPage/sessionsPhone.utils";
import type { SessionUser } from "@/components/sessionsPage/sessionsPage.types";

const NOW = Date.parse("2026-12-04T06:30:00Z");

function user(over: Partial<SessionUser> = {}): SessionUser {
  return {
    id: "u1",
    email: "a@example.com",
    displayName: "Ravi",
    role: "admin",
    lastSignInAt: null,
    createdAt: "2026-01-01T00:00:00Z",
    isBanned: false,
    bannedUntil: null,
    sessions: [],
    ...over,
  };
}
const session = (device: string, lastActiveAt: string) => ({ device, lastActiveAt }) as SessionUser["sessions"][number];

describe("sessions on a phone", () => {
  it("names roles in words", () => {
    expect(roleLabel("superadmin")).toBe("Super admin");
    expect(roleLabel(null)).toBe("No role");
    expect(roleLabel("auditor")).toBe("auditor");
  });

  it("tells phones from computers", () => {
    expect(deviceWords(user())).toBeNull();
    expect(deviceWords(user({ sessions: [session("Dart/3.5 (dart:io)", "2026-12-04T06:00:00Z")] }))).toBe("phone");
    expect(deviceWords(user({ sessions: [session("Chrome on macOS", "2026-12-04T06:00:00Z")] }))).toBe("computer");
    const both = user({ sessions: [session("okhttp/4", "2026-12-04T06:00:00Z"), session("Safari", "2026-12-04T06:00:00Z")] });
    expect(deviceWords(both)).toBe("phone and computer");
    expect(onPhoneOnly(both)).toBe(false);
  });

  it("says how recently they were active", () => {
    expect(whenWords(user({ sessions: [session("x", "2026-12-04T06:28:00Z")] }), NOW)).toBe("active now");
    expect(whenWords(user({ sessions: [session("x", "2026-12-04T06:18:00Z")] }), NOW)).toBe("12 min ago");
    expect(whenWords(user({ sessions: [session("x", "2026-12-04T03:30:00Z")] }), NOW)).toBe("3 h ago");
    expect(whenWords(user({ lastSignInAt: "2026-12-03T05:00:00Z" }), NOW)).toBe("last seen 3 Dec");
    expect(whenWords(user(), NOW)).toBe("never signed in");
  });

  it("puts a banned person's state first", () => {
    expect(sessionLine(user({ isBanned: true }), NOW)).toBe("Admin · banned");
    expect(sessionLine(user({ sessions: [session("Chrome", "2026-12-04T06:29:00Z")] }), NOW)).toBe("Admin · computer · active now");
  });
});
