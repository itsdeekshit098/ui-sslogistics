/** The page buttons to draw: numbers, with "..." where some are left out. At most `visible` entries (7 or more). */
export function pageItems(page: number, totalPages: number, visible = 7): (number | "...")[] {
  const slots = Math.max(7, Math.floor(visible));
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (totalPages <= slots) return range(1, totalPages);

  // Near an end: a run from that end, one gap, and the page at the other end.
  const run = slots - 2;
  if (page <= run - 1) return [...range(1, run), "...", totalPages];
  if (page > totalPages - run + 1) return [1, "...", ...range(totalPages - run + 1, totalPages)];

  // In the middle: both ends, two gaps, and a window around the current page.
  const around = slots - 4;
  const start = page - Math.floor((around - 1) / 2);
  return [1, "...", ...range(start, start + around - 1), "...", totalPages];
}
