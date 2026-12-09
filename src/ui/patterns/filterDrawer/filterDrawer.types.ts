import { ReactNode } from "react";

export interface FilterDrawerProps {
  /** Whether the drawer is open */
  open: boolean;
  /** Called when the drawer requests to close (backdrop click, X button, Escape, a pull down, or Close on a desktop) */
  onClose: () => void;
  /** Called when the user clicks "Apply Filters" */
  onApply: () => void;
  /**
   * Clears every filter. On a phone it takes the foot's left place ("Clear
   * all") where the desktop has Close; without it a phone shows Apply alone.
   */
  onClear?: () => void;
  /** Greys "Clear all" when no filter is on. */
  clearDisabled?: boolean;
  /** The filter form fields rendered inside the drawer body */
  children: ReactNode;
  /** Optional custom title — defaults to "Filters" */
  title?: string;
}
