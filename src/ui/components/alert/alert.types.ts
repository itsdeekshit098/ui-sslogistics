import type { HTMLAttributes, ReactNode } from "react";
import type { Tone } from "../../styles/tone";

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** What the message means. Danger and warning are announced assertively. */
  tone?: Tone;
  /** A short bold heading above the message. */
  title?: ReactNode;
  /** Replaces the tone's default icon (pass `null` for none). */
  icon?: ReactNode;
  /** Shows a close button that calls this. */
  onDismiss?: () => void;
  /** Controls such as a "Retry" button; `actionsPosition` says where they go. */
  action?: ReactNode;
  /** `right` (default) of the message, or `bottom`, under it (better for several buttons or a long message). */
  actionsPosition?: "right" | "bottom";
  /** `sm` has less padding and smaller text, for inside a card or a table. */
  size?: "sm" | "default";
  /** `middle` centres the icon and the buttons on the message, for a one-line alert. Default `top`. */
  verticalAlign?: "top" | "middle";
  /**
   * Scrolls the message into view when it appears or its text changes. For an
   * error under a tall form that scrolls inside a dialog: without it the
   * message lands below the fold and pressing Save looks like it did nothing.
   */
  scrollIntoView?: boolean;
}
