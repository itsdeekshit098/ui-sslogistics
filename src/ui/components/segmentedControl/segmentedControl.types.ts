import type { ReactNode } from "react";

export interface SegmentedControlItem {
  key: string;
  label: ReactNode;
  count?: number | string;
  /** `warning` draws the count as a small yellow badge: something there is waiting. */
  countTone?: "warning";
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  items: SegmentedControlItem[];
  value: string;
  onValueChange: (key: string) => void;
  className?: string;
  idPrefix?: string;
  /** Locks every option, e.g. while a save is in flight. */
  disabled?: boolean;
  size?: "sm" | "default" | "lg";
  /** The group's name for screen readers ("Theme", "Show"). */
  "aria-label"?: string;
  /** Segments share the container's width equally. */
  fullWidth?: boolean;
}
