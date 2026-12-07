import { describe, expect, it } from "vitest";
import { specialtiesLine } from "@/components/techniciansPage/techniciansPage.utils";

describe("specialtiesLine", () => {
  it("joins trades as one sentence-case line", () => {
    expect(specialtiesLine(["Electrical", "Battery"])).toBe("Electrical, battery");
  });

  it("drops blanks and gives null for none", () => {
    expect(specialtiesLine([" Brakes ", ""])).toBe("Brakes");
    expect(specialtiesLine([])).toBeNull();
    expect(specialtiesLine(["  "])).toBeNull();
  });
});
