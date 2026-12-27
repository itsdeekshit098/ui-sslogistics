import { describe, expect, it } from "vitest";
import { plateText, spacedPlate } from "@ui/utils/spacedPlate";

describe("spacedPlate", () => {
  it("puts a space wherever letters meet digits", () => {
    expect(spacedPlate("TS10UF2209")).toBe("TS 10 UF 2209");
    expect(spacedPlate("ts 10uf 2209")).toBe("TS 10 UF 2209");
    expect(spacedPlate("KA428059")).toBe("KA 428059");
  });
});

describe("plateText", () => {
  it("uses spaces a line can't break at", () => {
    expect(plateText("TS10UF2209")).toBe("TS\u00a010\u00a0UF\u00a02209");
  });
});
