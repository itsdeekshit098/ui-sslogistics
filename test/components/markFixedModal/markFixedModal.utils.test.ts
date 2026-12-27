import { describe, expect, it } from "vitest";
import { endedPapersText, otherRepairsText, startingPlace } from "@/components/markFixedModal/markFixedModal.utils";

const repair = (issue: string, date: string) => ({ issues: [issue], category: "mechanical" as const, repair_date: date });

describe("endedPapersText", () => {
  it("names every ended paper, and is silent when none has ended", () => {
    expect(endedPapersText({ fc_status: "expired", insurance_status: "expired" } as never)).toBe("Its FC and insurance have ended. Renew both before it runs again.");
    expect(endedPapersText({ insurance_status: "expired" } as never)).toBe("Its insurance has ended. Renew it before it runs again.");
    expect(endedPapersText({ fc_status: "expired", insurance_status: "expired", permit_status: "expired" } as never)).toContain("FC, insurance and permit have ended. Renew them");
    expect(endedPapersText({ fc_status: "expiring_soon" } as never)).toBeNull();
  });
});

describe("otherRepairsText", () => {
  it("names the other open repairs", () => {
    expect(otherRepairsText([], "TS 1")).toBeNull();
    expect(otherRepairsText([repair("Brakes", "2026-12-20")], "TS 1")).toBe("Another repair on TS 1 is still open: Brakes, since 20 Dec.");
    const four = ["Brakes", "Tyres", "Lights", "Horn"].map((n) => repair(n, "2026-12-20"));
    expect(otherRepairsText(four, "TS 1")).toMatch(/^4 other repairs on TS 1 are still open: .*; and 1 more\.$/);
  });
});

it("starts on Back on the road unless another repair is open", () => {
  expect(startingPlace(0)).toBe("road");
  expect(startingPlace(1)).toBe("maintenance");
});
