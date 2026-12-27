import { describe, expect, it } from "vitest";
import { lastFillHint, odometerNotice } from "@/components/createDieselModal/createDieselModal.utils";

const last = { current_odo: 87410, fill_date: "2026-12-20T05:00:00Z" };

describe("the odometer beside the last fill", () => {
  it("says how far was driven, or that the reading is too low", () => {
    expect(odometerNotice("88590", last)).toEqual({ tone: "info", text: "1,180 km driven since the last fill." });
    expect(odometerNotice("8741", last)?.tone).toBe("danger");
    expect(odometerNotice("87410", last)).toBeNull();
    expect(odometerNotice("", last)).toBeNull();
    expect(odometerNotice("500", undefined)).toBeNull();
  });

  it("gives the last reading, with its day unless that is today", () => {
    expect(lastFillHint(last, "2026-12-24")).toBe("Last fill was at 87,410 km, 20 Dec 2026");
    expect(lastFillHint(last, "2026-12-20")).toBe("Last fill was at 87,410 km");
    expect(lastFillHint(undefined)).toBeUndefined();
  });
});
