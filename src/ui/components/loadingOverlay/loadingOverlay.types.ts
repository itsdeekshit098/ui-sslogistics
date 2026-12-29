import type { HTMLAttributes, ReactNode } from "react";

/** Anything else (an `id`, `tabPanelProps`) goes on the outer box. */
export interface LoadingOverlayProps extends HTMLAttributes<HTMLElement> {
  /** True while the content underneath is being refetched. */
  busy: boolean;
  /** Text shown beside the spinner. */
  label?: string;
  children: ReactNode;
}
