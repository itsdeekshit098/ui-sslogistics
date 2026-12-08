import type { HTMLAttributes, ReactNode } from "react";

export interface ActionBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Bold first line on the left: what is pending ("2 unsaved changes", "₹38,000 · Sun 20 Dec"). */
  summary?: ReactNode;
  /** A quieter line under it (the day the changes are for). */
  detail?: ReactNode;
  /** The main button, on the right (a `Button`). */
  primary?: ReactNode;
  /** A second button before it ("Discard"). */
  secondary?: ReactNode;
  /** While saving: marks the bar busy for screen readers. The buttons show their own loading. */
  busy?: boolean;
  /** A failure from the last attempt, shown above the buttons. */
  error?: ReactNode;
  /** Replaces everything with a green confirmation line ("Saved"). */
  done?: ReactNode;
  /** More buttons, after `secondary` and before `primary`. */
  children?: ReactNode;
  testId?: string;
  /** Older name for `testId`. */
  "data-testid"?: string;
}
