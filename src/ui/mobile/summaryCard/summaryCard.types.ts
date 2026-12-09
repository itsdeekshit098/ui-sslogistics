import type { HTMLAttributes, ReactNode } from "react";

export interface SummaryStat {
  id: string;
  label: ReactNode;
  value: ReactNode;
  /** Colours the value: `danger` for overdue, `success` for money in. */
  tone?: "default" | "success" | "warning" | "danger";
}

export interface SummaryCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** What the big figure is ("Loans left to pay"), 14px. */
  label: ReactNode;
  /** The big figure, 32/700, tabular numbers, one line. */
  value: ReactNode;
  /** Two or three small figures under it. */
  stats?: SummaryStat[];
  /** A red-tinted line inside the card for something overdue ("2 EMIs overdue · ₹82,600"). */
  alert?: ReactNode;
  /** Makes the red line a button (with a chevron) that opens what is overdue. */
  onAlertClick?: () => void;
  /** At the top right: a small link or button. */
  action?: ReactNode;
  /** `navy` (default) for a module's money head; `plain` is a white card. */
  variant?: "navy" | "plain";
  /** Placeholders where the figures go. */
  loading?: boolean;
  testId?: string;
}
