import { describe, expect, it } from "vitest";
import { createRequire } from "node:module";

const { findReversedAutoEmis } = createRequire(import.meta.url)("../../scripts/reversed-auto-emis.js") as {
  findReversedAutoEmis: (supabase: unknown, ids: number[]) => Promise<Set<number>>;
};

type Payment = { id: number; installment_id: number; payment_method: string; reverses_payment_id: number | null };

/** Just enough of the client to run the two filtered reads against rows. */
function fakeSupabase(rows: Payment[], failOn?: "auto" | "reversals") {
  return {
    from: () => {
      let found = rows;
      let kind: "auto" | "reversals" = "auto";
      const query = {
        select: () => query,
        in: (column: keyof Payment, ids: number[]) => {
          if (column === "reverses_payment_id") kind = "reversals";
          found = found.filter((r) => ids.includes(r[column] as number));
          return query;
        },
        eq: (column: keyof Payment, value: unknown) => ((found = found.filter((r) => r[column] === value)), query),
        is: (column: keyof Payment, value: unknown) => ((found = found.filter((r) => r[column] === value)), query),
        then: (resolve: (v: unknown) => void) =>
          resolve(failOn === kind ? { data: null, error: { message: "timeout" } } : { data: found, error: null }),
      };
      return query;
    },
  };
}

const pay = (id: number, installment_id: number, payment_method: string, reverses_payment_id: number | null = null) =>
  ({ id, installment_id, payment_method, reverses_payment_id });

describe("findReversedAutoEmis", () => {
  it("finds an EMI whose automatic payment was reversed, and only that one", async () => {
    const rows = [
      pay(1, 10, "AUTO"), pay(2, 10, "AUTO", 1), // paid by the job, then reversed
      pay(3, 11, "AUTO"), // paid by the job, left alone
      pay(4, 12, "UPI"), pay(5, 12, "UPI", 4), // a person's own typing mistake, corrected
    ];
    expect([...(await findReversedAutoEmis(fakeSupabase(rows), [10, 11, 12, 13]))]).toEqual([10]);
  });

  it("looks through more installments than fit in one request", async () => {
    const ids = Array.from({ length: 250 }, (_, i) => i + 1);
    const rows = [pay(1000, 240, "AUTO"), pay(1001, 240, "AUTO", 1000)];
    expect([...(await findReversedAutoEmis(fakeSupabase(rows), ids))]).toEqual([240]);
  });

  it.each(["auto", "reversals"] as const)("throws when the %s read fails, so nothing is settled on a guess", async (failOn) => {
    const rows = [pay(1, 10, "AUTO"), pay(2, 10, "AUTO", 1)];
    await expect(findReversedAutoEmis(fakeSupabase(rows, failOn), [10])).rejects.toThrow(/timeout/);
  });
});
