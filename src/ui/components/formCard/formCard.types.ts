import type { HTMLAttributes, ReactNode } from "react";

export interface FormCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** The card's heading on a phone (17/600), e.g. "When", "Price". Not drawn on desktop. */
  title?: ReactNode;
  /** From 768px: a small grey heading over the section ("Customer"). Left out, wide screens draw no heading. */
  wideTitle?: ReactNode;
  /** A quiet line under the heading ("You can do this later"). Phone only. */
  description?: ReactNode;
  /** At the right of the heading: a small button ("Swap"). Phone only. */
  action?: ReactNode;
  /** Where the card sits among its siblings on a phone (CSS `order`), when the phone design orders sections differently. */
  phoneOrder?: number;
  children?: ReactNode;
}
