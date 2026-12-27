import { describe, expect, it } from "vitest";
import { dateParamsProblem } from "@/lib/dateParams";

const check = (query: string) => dateParamsProblem(new URLSearchParams(query), ["from_date", "to_date"]);

describe("dateParamsProblem", () => {
  it.each(["", "from_date=", "from_date=2026-12-01&to_date=2026-12-31", "other=nonsense"])("accepts %j", (query) => {
    expect(check(query)).toBeNull();
  });

  it.each(["from_date=yesterday", "to_date=2026-02-30", "from_date=2026-12-01&to_date=1"])("answers 400 to %j", (query) => {
    expect(check(query)?.status).toBe(400);
  });
});
