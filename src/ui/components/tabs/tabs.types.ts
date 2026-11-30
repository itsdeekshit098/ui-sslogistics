import type { ReactNode } from "react";

export type TabBadgeTone = "neutral" | "warning" | "danger";

export interface TabItem {
  /** Stable key used as the active value and in the panel's aria wiring. */
  key: string;
  label: string;
  icon?: ReactNode;
  /** Optional trailing count/badge, e.g. the number of rows behind the tab. */
  badge?: ReactNode;
  /** Colours the badge when the count needs attention. */
  badgeTone?: TabBadgeTone;
  /** An icon after the label. */
  trailingIcon?: ReactNode;
  disabled?: boolean;
  /** Makes the tab a link, so it can be opened in a new browser tab. */
  href?: string;
}

export interface TabsProps {
  items: TabItem[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  /** id prefix for the generated tab/panel ids; set when two tab bars coexist. */
  idPrefix?: string;
  size?: "sm" | "default" | "lg";
  /** Tabs share the container's width equally (phones always do when they fit). */
  fullWidth?: boolean;
  /** The line under the bar. Turn off when the container already draws one. */
  divider?: boolean;
}
