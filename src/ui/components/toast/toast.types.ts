import type { ReactNode } from "react";
import type { Tone } from "../../styles/tone";

/** Where the stack of toasts sits. On phones it is always full width, so only top or bottom shows. */
export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export interface ToastOptions {
  title?: ReactNode;
  description?: ReactNode;
  tone?: Tone;
  /** An icon before the text. */
  icon?: ReactNode;
  /** Milliseconds before it goes away. 0 keeps it until dismissed. Default 5000 (8000 for danger). */
  duration?: number;
  /** A single follow-up action, e.g. "Undo". */
  action?: { label: string; onClick: () => void };
}

export interface ToastApi {
  /** Shows a toast and returns its id. */
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

export interface ToastRecord extends ToastOptions {
  id: string;
}
