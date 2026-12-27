import { describe, expect, it, vi } from "vitest";
import { readAll } from "@/lib/readAll";

/** A table of `size` rows that, like the real one, never answers with more than 1,000. */
const table = (size: number) =>
  vi.fn(async (from: number, to: number) => ({
    data: Array.from({ length: Math.max(0, Math.min(size, to + 1, from + 1000) - from) }, (_, i) => from + i),
    error: null,
  }));

describe("readAll", () => {
  it("reads past the first thousand rows, each once and in order", async () => {
    const rows = await readAll<number>(table(2500));
    expect(rows).toEqual(Array.from({ length: 2500 }, (_, i) => i));
  });

  it.each([
    [0, 1],
    [999, 1],
    [1000, 2],
  ])("reads %i rows in %i call(s)", async (size, calls) => {
    const build = table(size);
    expect(await readAll(build)).toHaveLength(size);
    expect(build).toHaveBeenCalledTimes(calls);
  });

  it("stops at the most asked for", async () => {
    expect(await readAll(table(5000), 1500)).toHaveLength(1500);
  });

  it("throws a failed read instead of answering with no rows", async () => {
    await expect(readAll(async () => ({ data: null, error: { message: "down" } }))).rejects.toMatchObject({ message: "down" });
  });
});
