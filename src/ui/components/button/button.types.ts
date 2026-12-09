import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant =
  | "default"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "link"
  /** A soft blue tint with blue text: a small action beside a phone row ("Pay", "Renew"). */
  | "tonal";

export type ButtonSize = "default" | "sm" | "lg" | "icon";

/** How the icon and the label share the button's width. */
export type ButtonJustify = "center" | "start" | "between";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The visual style. `default` is the primary filled action. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /**
   * Render the single child element (a link, say) in place of a `<button>`,
   * giving it this button's look and props. `icon`, `trailingIcon`,
   * `hiddenLabel` and `loading` are ignored then: put them inside the child.
   */
  asChild?: boolean;
  /**
   * Shows a spinner, disables the button and sets `aria-busy`. The label stays,
   * so the width does not jump. The spinner takes the place of `icon` (or of
   * `trailingIcon` when there is only that); with neither, it sits before the label.
   */
  loading?: boolean;
  /** An icon before the label, for example `<PlusIcon size={16} />`. */
  icon?: ReactNode;
  /** An icon after the label, for example a chevron or an arrow. */
  trailingIcon?: ReactNode;
  /**
   * Show only the icon. The label (the children) is still read out by screen
   * readers, so there is no need for a separate `aria-label`. The button
   * becomes square at its size.
   */
  hiddenLabel?: boolean;
  /** Stretch to the width of the container. */
  fullWidth?: boolean;
  /**
   * Render a link (`<a>`) that looks like this button, for a download or an
   * address outside the app. For a page inside the app use `asChild` with
   * `next/link`. A `disabled` or `loading` link has no address, so it cannot be followed.
   */
  href?: string;
  /** With `href`: where it opens. `_blank` also sets `rel="noopener noreferrer"`. */
  target?: string;
  /** With `href`. */
  rel?: string;
  /** With `href`: save the file instead of opening it (a string names it). */
  download?: string | boolean;
  /** With `fullWidth`: keep the content centred (default), at the start, or icon and label at opposite ends. */
  justify?: ButtonJustify;
}
