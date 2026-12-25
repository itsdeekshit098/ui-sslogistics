import type { ElementType, HTMLAttributes, ReactNode } from "react";
import type { BadgeVariant } from "../../components/badge";
import type { Tone } from "../../styles/tone";

/** The colour of a line under the title: quiet by default, coloured when it says something needs doing. */
export type ListRowLineTone = "muted" | "danger" | "warning" | "success" | "primary";

export interface ListRowLine {
  content: ReactNode;
  tone?: ListRowLineTone;
  /** Free text (a note, a description): wraps to two lines at most. Other lines never cut off. */
  clamp?: boolean;
}

export interface ListRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onClick"> {
  /** The icon in the tinted square at the start. */
  icon?: ReactNode;
  /** A name whose initials fill the square instead of an icon (people, firms). */
  initials?: string;
  /** A node of its own at the start, in place of the square (a driver's shift bars, a date tile). */
  lead?: ReactNode;
  /** The square's tint: what the row means. Defaults to `neutral`. */
  tone?: Tone;
  /** The row's name, 16/600. Wraps; never cut off. */
  title: ReactNode;
  /** Up to three short lines under the title, 14px. Blank ones are dropped. */
  lines?: Array<ListRowLine | ReactNode>;
  /** A figure on the right, 16/700, on one line (₹ amounts). */
  amount?: ReactNode;
  amountTone?: "default" | "success" | "danger";
  /** Small text at the top right instead of an amount (a time, "2 h ago"). */
  aside?: ReactNode;
  /** A status on the right, under the amount: a `Badge`, or its label and variant. */
  badge?: ReactNode | { label: ReactNode; variant: BadgeVariant } | null;
  /**
   * Buttons beside the row ("Pay", "Renew"): siblings of the row's own tap
   * target, never inside it, so a tap on one never opens the row.
   */
  actions?: ReactNode;
  /** A `tel:` link for the green call button beside the row. Nothing is drawn when empty. */
  callHref?: string | null;
  /** Who the call button calls, for its label ("Call Ravi"). */
  callLabel?: string;
  /** Where the row goes when tapped. With `linkAs` for an in-app link. */
  href?: string;
  /** What a tap on the row does, when it is not a link. */
  onClick?: () => void;
  /** The link element for `href`, e.g. `next/link`'s `Link`. Defaults to `<a>`. */
  linkAs?: ElementType;
  /** A chevron at the end, for a row that opens something. Defaults to on when `href` or `onClick` is set and there are no actions. */
  chevron?: boolean;
  /** Marks the row as selected or current (`aria-current`). */
  current?: boolean;
  /**
   * Makes the row one choice of a list: with it set (true or false) the row is a
   * radio button with a round tick at the end, tinted when chosen. Put the rows
   * in an element with `role="radiogroup"`.
   */
  selected?: boolean;
  /** Greys the row and stops taps. */
  disabled?: boolean;
  /**
   * `default` has the 64px minimum and side padding for a card of rows, with a
   * divider between rows; `menu` keeps the 64px minimum with no divider and a
   * small edge (the rows of a sheet such as Add new); `bare` has neither (a row
   * inside another layout).
   */
  variant?: "default" | "bare" | "menu";
  testId?: string;
}

export interface ListRowSkeletonProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Short lines under the title (default 1). */
  lines?: number;
  variant?: "default" | "bare";
}
