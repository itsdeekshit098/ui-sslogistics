import type { DateRange } from "./rangeCalendar.utils";

export interface RangeCalendarProps {
  /** The first and last day (both "YYYY-MM-DD"); the same day twice for one day, null for none. */
  value: DateRange | null;
  onValueChange: (range: DateRange) => void;
  /** Today, as a date string. The app supplies it, so the library never reads the local clock for a business day. */
  today: string;
  min?: string;
  max?: string;
  testId?: string;
}
