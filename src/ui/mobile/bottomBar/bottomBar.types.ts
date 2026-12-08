import type { ElementType, HTMLAttributes, ReactNode } from "react";

export interface BottomBarItem {
  /** A stable key (the page's href, say). */
  id: string;
  label: ReactNode;
  icon: ReactNode;
  /** Where the tab goes. Without it the tab is a button (`onClick`). */
  href?: string;
  onClick?: () => void;
  /** The current tab: drawn as a lit pill and read as the current page. */
  active?: boolean;
  /** A red count of what is waiting there. Zero or missing shows none. */
  count?: number;
  /** For a tab that opens a screen over the page (More): whether it is open. */
  expanded?: boolean;
  testId?: string;
}

export interface BottomBarCentreAction {
  /** Read out for the raised button ("Add new"). */
  label: string;
  icon: ReactNode;
  onClick?: () => void;
  href?: string;
  /** Whether the sheet it opens is open. */
  expanded?: boolean;
  testId?: string;
}

export interface BottomBarProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** The tabs, in order. With a centre action, it sits in the middle of them (two each side). */
  items: BottomBarItem[];
  /** The raised round "+" in the middle. */
  centreAction?: BottomBarCentreAction;
  /** The link element for `href`, e.g. `next/link`'s `Link`. Defaults to `<a>`. */
  linkAs?: ElementType;
  /** Names the bar for screen readers. Defaults to "Main". */
  "aria-label"?: string;
  testId?: string;
}
