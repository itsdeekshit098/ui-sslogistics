import type { ReactNode, CSSProperties } from "react";
import type { ButtonVariant } from "../button/button.types";
import type { Tone } from "../../styles/tone";

/** How wide the dialog is on a desktop. Phones always get a full-width bottom sheet. */
export type ModalSize = "sm" | "md" | "lg" | "xl" | "full";

/** `center` is a dialog; `right` and `left` are side panels that slide in from that edge. */
export type ModalPlacement = "center" | "right" | "left";

/** A button in the modal's footer. */
export interface ModalAction {
  label: ReactNode;
  onClick?: () => void;
  /** An icon before the label. */
  icon?: ReactNode;
  /** Default: `default` for the primary action (`destructive` when the modal's `tone` is danger), `outline` for the secondary. */
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  /** Close the modal after `onClick`. Default: yes for the secondary action, no for the primary (it usually saves first). */
  closes?: boolean;
  /** `submit` makes the button submit the form named by `form`. */
  type?: "button" | "submit";
  /** Id of a `<form>` in the body that this button submits, so the form and its button can sit apart. */
  form?: string;
  "data-testid"?: string;
}

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  /**
   * Raises the modal above a parent modal for modal-on-modal flows.
   * All modals render through a portal on document.body.
   */
  nested?: boolean;
  /**
   * If true, clicking the backdrop overlay will NOT close the modal.
   * User must use explicit close actions (buttons, X icon).
   */
  disableBackdropClose?: boolean;
  /**
   * A placeholder for a dialog still on its way ("Opening…"). On a phone it
   * fades in rather than rising, and leaves at once when the real dialog
   * takes its place, so the sheet is seen to rise only once.
   */
  standIn?: boolean;
  /**
   * If true, pressing the Escape key will NOT close the modal.
   */
  disableEscapeClose?: boolean;

  /* ---- Ready-made layout. Give `title` and the modal draws its own header, body and footer. ---- */

  /** The heading. Giving it switches the modal to the ready-made layout, so `children` is just the body. */
  title?: ReactNode;
  description?: ReactNode;
  /** An icon before the title. By default the tone's icon (none for `neutral`). Pass `null` for none. */
  icon?: ReactNode;
  /** What the dialog means: colours the icon and makes the primary button destructive for `danger`. */
  tone?: Tone;
  /** An error to show above the body (`role="alert"`). */
  error?: ReactNode;
  primaryAction?: ModalAction;
  secondaryAction?: ModalAction;
  /** Content for the left of the footer, e.g. a "Delete" link. */
  footerStart?: ReactNode;
  /** Your own footer, in place of the two actions. */
  footer?: ReactNode;
  /**
   * A save is in progress: the backdrop, Escape and the close button stop
   * closing the modal and both actions are disabled until this is false again.
   */
  busy?: boolean;
  hideCloseButton?: boolean;

  /* ---- Shape. Work with both layouts. ---- */

  size?: ModalSize;
  /** Exact width on a desktop (a number is px). Wins over `size`. */
  width?: number | string;
  /** Fixed height on a desktop (a number is px); the body scrolls inside it. */
  height?: number | string;
  placement?: ModalPlacement;
  /** Called after the modal has been asked to close (the close button, Escape, the backdrop or a closing action). */
  onClose?: () => void;
  className?: string;
}

export interface ModalContentProps {
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
}

export interface ModalBodyProps {
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
}

export interface ModalHeaderProps {
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
}

export interface ModalFooterProps {
  /** Your own buttons. Leave out when you give actions. */
  children?: ReactNode;
  /** A figure that stays in view beside the button while the form scrolls ("₹23,670 profit"). */
  summary?: ReactNode;
  /** A quieter line under it ("₹36,000 − ₹12,330"). */
  detail?: ReactNode;
  /** The main button, on the right. While it is `loading`, the dialog is `busy`. */
  primaryAction?: ModalAction;
  /** The button before it, usually Cancel. Closes the dialog. */
  secondaryAction?: ModalAction;
  /** A save is in progress: nothing closes the dialog and both actions are disabled. */
  busy?: boolean;
  style?: CSSProperties;
  className?: string;
}

export interface ModalTitleProps {
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
}

export interface ModalDescriptionProps {
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
}
