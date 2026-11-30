import type { ReactNode } from "react";
import type { FieldSize } from "../input";

export interface MultiSelectProps<TOption> {
  options: TOption[];
  /** The picked values, if the caller keeps them. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[], options: TOption[]) => void;
  getOptionLabel: (option: TOption) => string;
  getOptionValue: (option: TOption) => string;
  /** A second, smaller line under the label. */
  getOptionDescription?: (option: TOption) => ReactNode;
  /** Shown but not pickable. */
  getOptionDisabled?: (option: TOption) => boolean;
  placeholder?: string;
  /** A search box above the list. Default true. */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** A "Select all" / "Clear all" button above the list. Default true. */
  selectAll?: boolean;
  /** A × that empties the field. Default true. */
  clearable?: boolean;
  /** Up to this many labels are written out in the field; beyond it, "3 selected". Default 2. */
  maxLabels?: number;
  emptyMessage?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  fieldSize?: FieldSize;
  className?: string;
  "data-testid"?: string;
  /* What a FormField hands its control. */
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  "aria-required"?: true;
}
