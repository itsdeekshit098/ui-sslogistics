import type { InputHTMLAttributes, ReactNode } from "react";

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  children?: ReactNode;
  size?: "sm" | "md" | "lg";
  /** A smaller line under the label. */
  hint?: ReactNode;
}

export interface RadioGroupItem {
  value: string;
  label: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  items: RadioGroupItem[];
  value: string;
  onValueChange: (value: string) => void;
  /** Names the group for screen readers. */
  label: string;
  name?: string;
  orientation?: "vertical" | "horizontal";
  disabled?: boolean;
  className?: string;
  /** Also show `label` as a heading. */
  showLabel?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  size?: "sm" | "md" | "lg";
}
