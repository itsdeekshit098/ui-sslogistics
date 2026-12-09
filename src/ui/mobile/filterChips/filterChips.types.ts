export interface FilterChipItem<K extends string = string> {
  key: K;
  label: string;
  /** Shown after the label ("Active 6"). Left out while it is not known. */
  count?: number;
}

export interface FilterChipsProps<K extends string = string> {
  items: FilterChipItem<K>[];
  value: K;
  onChange: (key: K) => void;
  /** Names the group for assistive technology. */
  label: string;
  disabled?: boolean;
  /** Each chip gets `${testIdPrefix}-${key}`. */
  testIdPrefix?: string;
}
