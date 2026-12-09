"use client";

import { Chip, Row } from "./filterChips.styles";
import type { FilterChipsProps } from "./filterChips.types";

/**
 * A row of pill filters above a phone list ("All 8", "Active 6",
 * "Maintenance 1"). The picked one is navy; the row scrolls sideways when the
 * chips do not fit, and is never squeezed.
 */
export function FilterChips<K extends string>({ items, value, onChange, label, disabled, testIdPrefix }: FilterChipsProps<K>) {
  return (
    <Row role="group" aria-label={label} data-ui="filter-chips">
      {items.map((item) => (
        <Chip
          key={item.key}
          type="button"
          $on={item.key === value}
          aria-pressed={item.key === value}
          data-testid={testIdPrefix ? `${testIdPrefix}-${item.key}` : undefined}
          disabled={disabled}
          onClick={() => onChange(item.key)}
        >
          {item.count === undefined ? item.label : `${item.label} ${item.count}`}
        </Chip>
      ))}
    </Row>
  );
}
