import { describe, expect, it } from "vitest";
import { newPasswordProblem } from "@/lib/passwordRules";

describe("newPasswordProblem", () => {
  it.each(["12345678", "a longer one with spaces", "é".repeat(36)])("accepts %s", (password) => {
    expect(newPasswordProblem(password)).toBeNull();
  });

  // 72 bytes is all the sign-in service reads, so "é" counts twice.
  it.each([undefined, null, 12345678, "", "1234567", "a".repeat(73), "é".repeat(37)])("refuses %j", (password) => {
    expect(newPasswordProblem(password)).toEqual(expect.any(String));
  });
});
