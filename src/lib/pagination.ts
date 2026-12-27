/**
 * Parses `page` / `page_size` query params into a clamped page number, a
 * clamped page size, and the `[from, to]` pair `.range()` expects.
 *
 * `defaultPageSize`/`maxPageSize` are left as call-site parameters rather
 * than fixed constants — different lists have deliberately different caps
 * (e.g. an owner-picker dropdown wants a larger default page than a ledger
 * table), and this only centralizes the arithmetic, not the tuning.
 */
/** Past any real list; a bigger number overflows the database's own counter. */
const MAX_PAGE = 1_000_000;

/** A finite whole number, or null for text, blanks, decimals and Infinity. */
function wholeNumber(raw: string | null): number | null {
  if (raw === null || raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) ? n : null;
}

export function parsePageParams(
  searchParams: URLSearchParams,
  { defaultPageSize, maxPageSize, sizeParam = "page_size" }: { defaultPageSize: number; maxPageSize: number; sizeParam?: string },
): { page: number; pageSize: number; from: number; to: number } {
  const page = Math.min(MAX_PAGE, Math.max(1, wholeNumber(searchParams.get("page")) ?? 1));
  const pageSize = Math.min(
    maxPageSize,
    Math.max(1, wholeNumber(searchParams.get(sizeParam)) || defaultPageSize),
  );
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  return { page, pageSize, from, to };
}
