import type { ReactNode } from "react";

export interface FormNoticeProps {
  /** How many fields are wrong. Above zero it says so, and the fields say what. */
  problems?: number;
  /** Why saving failed, in the server's own words. Shown when no field is wrong. */
  error?: ReactNode;
  /** The save never reached the server: says that, and that nothing typed is lost. */
  offline?: boolean;
  /** Saves again; shown with `error` or `offline`. */
  onRetry?: () => void;
  /** Saving again now: the button is locked. */
  retrying?: boolean;
}
