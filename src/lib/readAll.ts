/** The most rows the database answers with at once, whatever `.limit()` asks for. */
const ROWS_AT_A_TIME = 1000;

/**
 * Every row of a query, read a page at a time. A plain read stops at 1,000 rows
 * without saying so, which made exports lose rows and totals come out short.
 *
 * `build` makes the query afresh for each page and must sort it by something
 * unique (add `.order("id")` last), or rows can be missed between pages.
 * A failed read is thrown, never treated as "no rows": an empty answer would
 * show as ₹0 owed. `max` stops a runaway export.
 */
export async function readAll<T>(
  build: (from: number, to: number) => PromiseLike<{ data: unknown; error: unknown }>,
  max = Infinity,
): Promise<T[]> {
  const rows: T[] = [];
  while (rows.length < max) {
    const wanted = Math.min(ROWS_AT_A_TIME, max - rows.length);
    const { data, error } = await build(rows.length, rows.length + wanted - 1);
    if (error) throw error;
    const page = (data ?? []) as T[];
    rows.push(...page);
    if (page.length < wanted) break;
  }
  return rows;
}
