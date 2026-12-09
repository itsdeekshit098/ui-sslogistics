import type { HTMLAttributes, ReactNode } from "react";

export interface FactListItem {
  id: string;
  label: ReactNode;
  value: ReactNode;
  /** Colours the value: `success` for money in, `warning` for money waiting, `danger` for overdue. */
  tone?: "default" | "success" | "warning" | "danger";
}

export interface FactListProps extends Omit<HTMLAttributes<HTMLDListElement>, "children"> {
  /** One line each: the label on the left, its value on the right. */
  items: FactListItem[];
  testId?: string;
}
