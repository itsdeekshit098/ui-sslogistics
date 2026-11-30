import type { NativeDateInputProps } from "./nativeDateInput.types";

/**
 * The platform's own date or month field, unstyled. It is for the two places
 * that lay a transparent picker over a heading so a tap opens the phone's
 * calendar, and for a field that commits as you type. Everywhere else use
 * `DatePicker` or `MonthPicker`.
 */
export function NativeDateInput(props: NativeDateInputProps) {
  return <input data-ui="native-date-input" {...props} />;
}
