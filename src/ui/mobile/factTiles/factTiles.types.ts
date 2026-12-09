import type { ReactNode } from "react";

export type FactTone = "default" | "danger" | "warning" | "success";

export interface FactTileProps {
  /** What the figure is ("Insurance until"), 13px. */
  label: ReactNode;
  /** The figure, 20/700. */
  value: ReactNode;
  /** A line under it ("6 days left", "should be 4.2"). */
  sub?: ReactNode;
  /** `danger` and `warning` tint the whole tile, for a figure that needs acting on. */
  tone?: FactTone;
  /** Placeholders where the figures go. */
  loading?: boolean;
  testId?: string;
}

export interface FactTilesProps {
  children: ReactNode;
}
