import type { ReactNode } from "react";
import type { Tone } from "../../styles/tone";

export interface NoticeCardProps {
  /** The icon in the tinted square at the start. */
  icon: ReactNode;
  /** The square's tint. Defaults to `danger`. */
  tone?: Tone;
  /** What needs attention ("3 papers need attention"), 16/700. */
  title: ReactNode;
  /** The detail under it ("1 FC expired · 2 insurance ending"). */
  description?: ReactNode;
  /** What a tap does. Without it the card is not a button and has no chevron. */
  onClick?: () => void;
  /** For a card that narrows the list below it: on while the list is narrowed. Shows a × instead of the chevron. */
  pressed?: boolean;
  testId?: string;
}
