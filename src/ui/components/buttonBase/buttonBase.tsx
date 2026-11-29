import type { ButtonBaseProps } from "./buttonBase.types";

/**
 * A button with no look: for a card, a row or an icon that is clickable and
 * drawn by its caller. Anything that looks like a button is a `Button`.
 * Like a native button it submits a form unless given `type="button"`.
 */
export function ButtonBase(props: ButtonBaseProps) {
  return <button data-ui="button-base" {...props} />;
}
