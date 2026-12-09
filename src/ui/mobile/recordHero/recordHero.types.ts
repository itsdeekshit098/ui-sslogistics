import type { HTMLAttributes, ReactNode } from "react";

export interface RecordHeroTile {
  id: string;
  /** The figure, 17/700 ("₹10,78,800"). */
  value: ReactNode;
  /** What it is, under it ("Left to pay"). */
  label: ReactNode;
}

export interface RecordHeroProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** A quiet line at the top ("Vehicle loan · SF-HYD-7781"). */
  eyebrow?: ReactNode;
  /** A status at the top right (a `Badge`). */
  badge?: ReactNode;
  /** The record's name, large ("Shriram Finance"). */
  title?: ReactNode;
  /** A line under the name ("TS 08 UA 7733 · Sri Srinivasa Enterprises"). */
  subtitle?: ReactNode;
  /** One big figure instead of (or after) the name ("₹3,50,250.50"). */
  value?: ReactNode;
  /** Two (or three) figures side by side on darker tiles. */
  tiles?: RecordHeroTile[];
  /** A line on its own band: red for something overdue, plain for a fact ("Auto debit from HDFC 6532"). */
  note?: { icon?: ReactNode; content: ReactNode; tone?: "danger" | "plain" } | null;
  /** A bar of how far along it is, with words under each end. */
  progress?: { percent: number; start?: ReactNode; end?: ReactNode } | null;
  testId?: string;
}
