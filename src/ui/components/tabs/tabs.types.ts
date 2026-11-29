import type { ReactNode } from "react";

export interface TabItem {
  /** Stable key used as the active value and in the panel's aria wiring. */
  key: string;
  label: string;
  icon?: ReactNode;
  /** Optional trailing count/badge, e.g. the number of rows behind the tab. */
  badge?: ReactNode;
  /** An icon after the label. */
  trailingIcon?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  /** id prefix for the generated tab/panel ids; set when two tab bars coexist. */
  idPrefix?: string;
  size?: "sm" | "default" | "lg";
  /** Tabs share the container's width equally. */
  fullWidth?: boolean;
}
