import type React from "react";
import type { FieldSize } from "../input";

/** What a custom row (`renderOption`) is told about the option it draws. */
export interface ComboboxOptionState {
  selected: boolean;
  highlighted: boolean;
  disabled: boolean;
  /** What the user has typed, for marking the match. */
  query: string;
}

export interface ComboboxProps<TOption> {
  options: TOption[];
  value: string;
  onValueChange: (value: string, option: TOption | null) => void;
  getOptionLabel: (option: TOption) => string;
  getOptionValue: (option: TOption) => string;
  /** A second, smaller line under the label. */
  getOptionDescription?: (option: TOption) => React.ReactNode;
  /** More words the search should find the option by (a model, an owner). */
  getOptionKeywords?: (option: TOption) => string[];
  /** Shown but not pickable; the keyboard skips it. */
  getOptionDisabled?: (option: TOption) => boolean;
  /** Puts the options under headings. Options keep their order inside each heading; headings appear in the order first met. */
  getOptionGroup?: (option: TOption) => string;
  /** Draw a row yourself instead of label + description. The tick for the selected option is still added. */
  renderOption?: (option: TOption, state: ComboboxOptionState) => React.ReactNode;
  id?: string;
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyMessage?: React.ReactNode;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  inputClassName?: string;
  clearable?: boolean;
  "data-testid"?: string;
  /** Sits under the options, for an action such as "Add a new vendor". */
  footer?: React.ReactNode;

  // ── Searching ──
  /**
   * How typing narrows the list. `true` (default): by label and keywords,
   * ignoring capitals and spaces. `false`: not at all, for when the options
   * already come filtered from the server (see `onSearch`). A function:
   * your own rule.
   */
  filter?: boolean | ((option: TOption, query: string) => boolean);
  /** Match the label only, not the keywords. */
  matchLabelOnly?: boolean;
  /** Called with the typed text once typing pauses for `debounce` ms; use it to fetch options from the server. */
  onSearch?: (query: string) => void;
  /** Pause (ms) before `onSearch` is called. Default 300. */
  debounce?: number;
  /** Called on every keystroke with the typed text, straight away. */
  onInputChange?: (query: string) => void;
  /** Open the list only once this many characters are typed. Default 0. */
  minChars?: number;
  /** Show at most this many matches. Default: all. */
  maxOptions?: number;
  /** Mark the typed text inside each label. */
  highlightMatches?: boolean;
  /** Open the list as soon as the field gets focus. Default true; when false it opens on typing or the arrow keys. */
  openOnFocus?: boolean;

  // ── Look ──
  /** Height of the field, as on `Input`. */
  fieldSize?: FieldSize;
  /** A spinner in place of the arrow, and `loadingMessage` while there are no options yet. */
  loading?: boolean;
  loadingMessage?: React.ReactNode;
  /** The icon at the start of the field. Default a magnifier; `null` for none. */
  icon?: React.ReactNode | null;
}
