"use client";

import { useIsMobile } from "../../hooks/useIsMobile";
import { Chip, Count, Row, Words } from "./filterChips.styles";
import type { FilterChipsProps } from "./filterChips.types";

/**
 * A row of filters above a list ("All 8", "Active 6", "Maintenance 1"). On a
 * phone they are pills, the picked one is navy, and the row scrolls sideways.
 * From 768px they are 36px boxes that wrap, the picked one tinted blue.
 */
export function FilterChips<K extends string>({ items, value, onChange, label, disabled, testIdPrefix }: FilterChipsProps<K>) {
  const isMobile = useIsMobile();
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
          {item.count === undefined ? (
            item.label
          ) : isMobile ? (
            // One run of text, as the phone design has it.
            `${item.label} ${item.count}`
          ) : (
            <Words>
              {item.label} <Count>{item.count}</Count>
            </Words>
          )}
        </Chip>
      ))}
    </Row>
  );
}
