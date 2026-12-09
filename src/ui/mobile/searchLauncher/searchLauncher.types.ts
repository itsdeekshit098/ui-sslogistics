import type { ElementType, HTMLAttributes } from "react";

export interface SearchLauncherProps extends Omit<HTMLAttributes<HTMLElement>, "onClick"> {
  /** The hint inside, starting "Search" ("Search trips, vehicles, people"). */
  placeholder: string;
  /** Opens the search screen. */
  href?: string;
  onClick?: () => void;
  /** The link element for `href`, e.g. `next/link`'s `Link`. Defaults to `<a>`. */
  linkAs?: ElementType;
  /** `onNavy`: a white pill on a navy hero. `default`: a white field with a border on the grey page. */
  variant?: "default" | "onNavy";
  testId?: string;
}
