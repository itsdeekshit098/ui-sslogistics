import { describe, it, expect } from "vitest";
import { textFieldsProblem } from "@/lib/textFields";

describe("textFieldsProblem", () => {
  it("passes text within the limit, and fields that are absent or empty", () => {
    expect(textFieldsProblem({ name: "Ravi", place: "", note: null }, { name: 10, place: 10, note: 10, other: 10 })).toBeNull();
  });

  it.each([[{ name: { a: 1 } }], [{ name: 5 }], [{ name: ["a"] }], [{ name: "x".repeat(11) }]])("refuses %j", (body) => {
    expect(textFieldsProblem(body, { name: 10 })?.status).toBe(400);
  });
});
