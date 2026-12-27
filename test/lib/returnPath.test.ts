import { describe, expect, it } from "vitest";
import { safeReturnPath, signInHref } from "@/lib/returnPath";

describe("safeReturnPath", () => {
  it("keeps a page of the app with its search", () => {
    expect(safeReturnPath("/admin/loans/12?tab=paid")).toBe("/admin/loans/12?tab=paid");
  });

  it.each([
    null, "", "/admin", "/admin/", "/", "/login", "loans", "//evil.example/admin/x", "https://evil.example/admin/x",
    "/admin//evil.example", "/admin/\\evil.example", "/admin/../login", "/admin/%2e%2e/login", "/administrator/x", `/admin/${"a".repeat(600)}`,
  ])("refuses %s", (value) => {
    expect(safeReturnPath(value)).toBeNull();
  });
});

describe("signInHref", () => {
  it("says why, and where to come back to", () => {
    expect(signInHref("idle_timeout", "/admin/trip-bookings?tab=done")).toBe("/login?reason=idle_timeout&next=%2Fadmin%2Ftrip-bookings%3Ftab%3Ddone");
    expect(signInHref("session_expired", "/admin")).toBe("/login?reason=session_expired");
  });
});
