import { describe, expect, it } from "vitest";
import { partKind } from "@/components/phoneList";

describe("partKind", () => {
  it("reads the kind of work from its words", () => {
    expect(partKind("Brake pads")).toBe("brakes");
    expect(partKind("Front tyre puncture")).toBe("tyres");
    expect(partKind("Battery")).toBe("electrical");
    expect(partKind("Clutch plate")).toBe("engine");
    expect(partKind("Dent and paint")).toBe("body");
  });

  it("falls back to other for anything else, or nothing", () => {
    expect(partKind("Mirror bracket")).toBe("other");
    expect(partKind(null)).toBe("other");
    expect(partKind(undefined)).toBe("other");
  });
});
