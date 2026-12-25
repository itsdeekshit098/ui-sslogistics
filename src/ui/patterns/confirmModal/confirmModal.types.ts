import type { ReactNode } from "react";
import type { ListRowProps } from "../../mobile/listRow";
import type { Tone } from "../../styles/tone";

/** What a phone's confirm sheet says. Kept apart from its icon so a tested function can build it. */
export interface ConfirmPhoneWords {
  /** The question: "Cancel this booking?". */
  title: string;
  /** The record itself, as its list shows it: "Warangal → Hyderabad". */
  name: ReactNode;
  /** Up to three lines that tell it from the others: its date, who it is for. */
  lines?: ListRowProps["lines"];
  /** Something the person must settle themselves, in a yellow box. */
  warning?: string | null;
  /** What will happen, in plain words. */
  text: string;
  /** Names the action: "Cancel booking", never "Confirm". */
  confirmText: string;
}

export interface ConfirmPhoneView extends ConfirmPhoneWords {
  /** The icon the record has in its list. */
  icon?: ReactNode;
  /** Initials in place of an icon, for a person. */
  initials?: string;
  tone?: Tone;
}

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  /** Blocks the confirm button while a caller-supplied precondition is unmet
   * (e.g. a typed confirmation phrase that doesn't match yet). */
  confirmDisabled?: boolean;
  error?: string | null;
  icon?: ReactNode;
  children?: ReactNode;
  /**
   * Below 768px, a sheet that shows the record, what will happen, and
   * "Keep it" beside one red button. `title`, `description`, `confirmText`,
   * `cancelText`, `icon` and `children` are then for wider screens only.
   */
  phone?: ConfirmPhoneView | null;
}
