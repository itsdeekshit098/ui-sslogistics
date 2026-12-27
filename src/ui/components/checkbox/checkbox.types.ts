import type { InputHTMLAttributes, ReactNode } from "react";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size" | "onChange" | "checked" | "defaultChecked"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Neither checked nor unchecked: some of a group are selected. */
  indeterminate?: boolean;
  /** The text beside the box. Without it, give the checkbox an `aria-label`. */
  children?: ReactNode;
  size?: "sm" | "md" | "lg";
  /** A smaller line under the label. */
  hint?: ReactNode;
  /** An error under the label; also marks the box invalid. */
  error?: ReactNode;
  /** Show the box only. The `children` are still read out by screen readers. */
  hiddenLabel?: boolean;
  /** Shows its state but cannot be changed. */
  readOnly?: boolean;
}

export interface CheckboxGroupItem {
  value: string;
  label: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  items: CheckboxGroupItem[];
  /** The ticked values, if the caller keeps them. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Names the group. */
  label: string;
  /** Also show `label` as a heading. */
  showLabel?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  orientation?: "vertical" | "horizontal";
  /**
   * `boxes` draws each choice as an equal box in a two-column grid, the whole
   * box clickable, with "Choose all that apply" beside the heading. Ticking
   * one moves nothing.
   */
  variant?: "list" | "boxes";
  /** The words beside a `boxes` heading. Pass null to leave them out. */
  instruction?: ReactNode;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  className?: string;
}
