import type { InputHTMLAttributes, ReactNode } from "react";

/** The height of a field; `sm`, `default` and `lg` line up with the same Button sizes. */
export type FieldSize = "sm" | "default" | "lg";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  /** Height of the field. (Not the HTML `size` attribute, which is a width in characters.) */
  fieldSize?: FieldSize;
  /** What the × button is called by screen readers. Default "Clear". */
  clearLabel?: string;
  /** `data-testid` for the × button. */
  clearTestId?: string;
  /** Text or an icon inside the field, before what is typed ("₹", "+91"). */
  prefix?: ReactNode;
  /** Text inside the field, after what is typed ("km", "litres"). */
  suffix?: ReactNode;
  /** An icon at the start of the field. */
  icon?: ReactNode;
  /** An icon at the end of the field. */
  trailingIcon?: ReactNode;
  /**
   * A × button that empties the field while it has text. It fires the field's
   * own `onChange` with an empty value, so a controlled field needs nothing extra.
   */
  clearable?: boolean;
  /** Called after the × button has emptied the field. */
  onClear?: () => void;
  /** A spinner at the end of the field (while a lookup runs, say). */
  loading?: boolean;
  /**
   * With any of the options above, the field is drawn by a box around the
   * input, and `className` goes on that box. This class goes on the input itself.
   */
  inputClassName?: string;
}
