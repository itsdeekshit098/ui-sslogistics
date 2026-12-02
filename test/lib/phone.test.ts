import { describe, it, expect } from "vitest";
import { phoneDigits } from "@/lib/phone";

describe("phoneDigits", () => {
  it("drops letters and symbols", () => expect(phoneDigits("dfsd")).toBe(""));
  it("keeps digits from mixed text", () => expect(phoneDigits("98-76 54x3210")).toBe("9876543210"));
  it("stops at ten digits", () => expect(phoneDigits("98765432101234")).toBe("9876543210"));
});
