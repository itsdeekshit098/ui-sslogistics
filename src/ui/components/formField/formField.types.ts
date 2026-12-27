import type { HTMLAttributes, ReactNode } from "react";

/** What a FormField hands its control so label, hint and error are all wired up. */
export interface FormControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  "aria-required"?: true;
}

/** A third, half, two thirds or all of a form's width. */
export type WideSpan = 2 | 3 | 4 | 6;

export interface FormFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label: ReactNode;
  /** The label from 768px, where the desktop design words it differently. */
  wideLabel?: ReactNode;
  /** The message from 768px when the error only says the field is empty ("… is required"). */
  wideRequired?: string;
  /** From 768px, its place in a `wideForm` grid… */
  wideAt?: number;
  /** …and how many of the grid's six columns it takes. Default 2. */
  wideSpan?: WideSpan;
  /** Marks the field required: an asterisk on the label and `aria-required` on the control. */
  required?: boolean;
  /** From 768px, says "(optional)" after the label. A phone marks only what is required. */
  optional?: boolean;
  /** Helper text under the control. */
  hint?: ReactNode;
  /** Error text under the control; also marks the control invalid. */
  error?: ReactNode;
  /**
   * The control. Pass a function to receive the props that tie it to the label,
   * hint and error (`<Input {...control} />`); pass an element when it has its
   * own `id`, and give that same id as `htmlFor`.
   */
  children: ReactNode | ((control: FormControlProps) => ReactNode);
  /** The control's id when `children` is an element rather than a function. */
  htmlFor?: string;
}
