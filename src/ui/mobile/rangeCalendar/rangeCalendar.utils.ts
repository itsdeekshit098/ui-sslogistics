export interface DateRange {
  start: string;
  end: string;
}

/**
 * The range after a tap. The first tap starts again on that day; the next one
 * ends it, unless it falls before the start, which starts again there.
 */
export function nextRange(range: DateRange | null, day: string, ending: boolean): { range: DateRange; ending: boolean } {
  if (ending && range && day >= range.start) return { range: { start: range.start, end: day }, ending: false };
  return { range: { start: day, end: day }, ending: true };
}

const DAY_MS = 86_400_000;
const utc = (date: string) => new Date(`${date}T00:00:00Z`);

/** Days in the range, counting both ends. */
export function rangeDays({ start, end }: DateRange): number {
  return Math.round((utc(end).getTime() - utc(start).getTime()) / DAY_MS) + 1;
}

/** "3 days", or "One day". */
export function rangeCount(range: DateRange): string {
  const days = rangeDays(range);
  return days === 1 ? "One day" : `${days} days`;
}

/** "Sat 12 – Mon 14 Dec", "Mon 30 Nov – Tue 1 Dec" or "Sun 20 Dec"; the year too when it isn't `today`'s. */
export function rangeLabel({ start, end }: DateRange, today: string): string {
  const day = (date: string, month: boolean, year: boolean) => {
    const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "UTC" }).format(utc(date));
    return [part({ weekday: "short" }), part({ day: "numeric" }), month && part({ month: "short" }), year && date.slice(0, 4)].filter(Boolean).join(" ");
  };
  const showYear = end.slice(0, 4) !== today.slice(0, 4) || start.slice(0, 4) !== end.slice(0, 4);
  if (start === end) return day(start, true, showYear);
  return `${day(start, start.slice(0, 7) !== end.slice(0, 7), start.slice(0, 4) !== end.slice(0, 4))} – ${day(end, true, showYear)}`;
}
