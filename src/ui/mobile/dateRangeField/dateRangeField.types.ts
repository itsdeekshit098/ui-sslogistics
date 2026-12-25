import type { DateRange } from "../rangeCalendar";

export interface DateRangeFieldProps {
  value: DateRange | null;
  /** Called once, when the days chosen in the sheet are accepted. */
  onValueChange: (range: DateRange) => void;
  /** Today, as a date string supplied by the app. */
  today: string;
  /** The sheet's heading, e.g. "When is the trip?". */
  title: string;
  min?: string;
  max?: string;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  "aria-describedby"?: string;
  "aria-label"?: string;
  testId?: string;
}
