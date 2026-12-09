import type React from "react";
import type { ReactNode } from "react";

export interface FloatingActionButtonProps {
  label: string;
  onClick: () => void;
  /** Defaults to "+". `null` draws the top-bar button as a word alone ("Record payment"). */
  icon?: ReactNode;
  disabled?: boolean;
  /**
   * Why the action is unavailable. Touch screens have no hover tooltip, so
   * tapping the (greyed) button shows this in a bubble instead.
   */
  disabledReason?: string;
  testId?: string;
  /**
   * Background colour for this button. Leave unset to use the accent from the
   * nearest AccentProvider (or the default primary colour).
   */
  accent?: string;
}

export interface PhoneBarButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type"> {
  /** The accessible name, also shown as a tooltip. */
  label: string;
  icon: ReactNode;
  testId?: string;
  /** A small count on the icon, e.g. how many filters are on; 0 or unset draws none. */
  count?: number;
  /** Work it started is under way (a download): a spinner in place of the icon, and it can't be pressed again. */
  loading?: boolean;
  /** Lets it be a `<Menu>` trigger, which positions and focuses from it. */
  ref?: React.Ref<HTMLElement>;
}
