import { describe, expect, it } from "vitest";
import { statusLabel } from "@/lib/statusLabels";

describe("statusLabel", () => {
  it("gives the desktop's word and colour", () => {
    expect(statusLabel("paper", "ended")).toEqual({ label: "Ended", variant: "destructive-subtle" });
    expect(statusLabel("salary", "to_pay")).toEqual({ label: "To pay", variant: "destructive-subtle" });
  });

  it("keeps the phone's own words and colours", () => {
    const phone = { phone: true };
    expect(statusLabel("paper", "ended", phone)).toEqual({ label: "Expired", variant: "destructive-subtle" });
    expect(statusLabel("paper", "missing", phone)).toEqual({ label: "Not uploaded", variant: "secondary" });
    expect(statusLabel("trip", "upcoming", phone)).toEqual({ label: "Confirmed", variant: "secondary" });
    expect(statusLabel("trip", "cancelled", phone)).toEqual({ label: "Cancelled", variant: "destructive-subtle" });
    expect(statusLabel("salary", "to_pay", phone)).toEqual({ label: "To pay", variant: "warning-subtle" });
  });

  it("falls back to the shared word when the phone has no word of its own", () => {
    expect(statusLabel("repair", "fixed", { phone: true })).toEqual(statusLabel("repair", "fixed"));
  });
});
