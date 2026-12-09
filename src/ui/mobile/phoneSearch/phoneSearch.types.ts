import type { ReactNode } from "react";

export interface PhoneSearchProps {
  /** The top-bar icon's name, e.g. "Search drivers". */
  label: string;
  /** Whether a search is in force (the field has text). It keeps the field open, so a filtered list always says why. */
  active: boolean;
  /** Clears the search; called by the × beside the field and by Escape, which then fold it away. */
  onCancel: () => void;
  /** The page's own search field (and anything that belongs beside it). */
  children: ReactNode;
  testId?: string;
  disabled?: boolean;
}
