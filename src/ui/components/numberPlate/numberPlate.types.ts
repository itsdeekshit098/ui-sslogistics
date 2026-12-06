import type React from "react";

export interface NumberPlateProps {
  /** The registration number as written on the vehicle ("TN 09 AB 1234"), or it with a search match marked. */
  children: React.ReactNode;
  /** `lg` for a record's heading; `sm` (default) inside lists and cards. */
  size?: "sm" | "lg";
  className?: string;
}
