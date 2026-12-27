import { describe, it, expect } from "vitest";
import { escapeLike, plateOrFilter } from "@/lib/escapeLike";

describe("escapeLike", () => {
  it("escapes a percent sign", () => {
    expect(escapeLike("50%")).toBe("50\\%");
  });

  it("escapes an underscore", () => {
    expect(escapeLike("a_b")).toBe("a\\_b");
  });

  it("escapes a literal backslash", () => {
    expect(escapeLike("a\\b")).toBe("a\\\\b");
  });

  it("escapes multiple wildcards in one string", () => {
    expect(escapeLike("50%_off")).toBe("50\\%\\_off");
  });

  it("leaves a plain string untouched", () => {
    expect(escapeLike("Chennai")).toBe("Chennai");
  });

  it("returns an empty string unchanged", () => {
    expect(escapeLike("")).toBe("");
  });
});

describe("plateOrFilter", () => {
  it("finds a plate typed with or without spaces, saved with or without them", () => {
    const either = 'vehicle_number.ilike."%AP39KJ3465%",vehicle_number.ilike."%AP 39 KJ 3465%"';
    expect(plateOrFilter("vehicle_number", "AP39KJ3465")).toBe(either);
    expect(plateOrFilter("vehicle_number", "AP 39 KJ 3465").split(",").sort()).toEqual(either.split(",").sort());
  });

  it("keeps the text as typed, and quotes a comma", () => {
    expect(plateOrFilter("vehicle_number", "a,b")).toBe('vehicle_number.ilike."%a,b%"');
  });
});
