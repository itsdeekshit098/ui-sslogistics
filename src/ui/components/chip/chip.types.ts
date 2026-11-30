import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { Tone } from "../../styles/tone";

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  children: ReactNode;
  tone?: Tone;
  /** How it is drawn: a soft tint, an outline, or a solid fill. */
  variant?: "subtle" | "outline" | "solid";
  size?: "sm" | "md" | "lg";
  /** An icon (or a small avatar) before the label. */
  icon?: ReactNode;
  /** An icon after the label. */
  trailingIcon?: ReactNode;
  /** For a chip that toggles (a filter): shows it as selected. */
  selected?: boolean;
  /** Adds a remove button that calls this. */
  onRemove?: () => void;
  /** Label for the remove button (default "Remove"). */
  removeLabel?: string;
}
