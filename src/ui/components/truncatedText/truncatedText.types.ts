export interface TruncatedTextProps {
  /** Shown on one line, and again in full in the tooltip when it is cut off. */
  text: string;
  /**
   * A CSS length to cut off at, from `md` up. A table column grows to fit its
   * longest value, so a table cell needs this; a box with its own width does not.
   */
  maxWidth?: string;
}
