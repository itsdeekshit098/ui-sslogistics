"use client";

import { forwardRef, useId } from "react";
import { Dot, Group, Wrapper } from "./radio.styles";
import type { RadioGroupProps, RadioProps } from "./radio.types";

/** One radio button with its label. Use `RadioGroup` for a set. */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { children, disabled, className, ...props },
  ref,
) {
  return (
    <Wrapper data-ui="radio" $disabled={!!disabled} className={className}>
      <Dot {...props} ref={ref} type="radio" disabled={disabled} />
      {children}
    </Wrapper>
  );
});

/**
 * Pick exactly one of a few visible options. Native radios under the hood, so
 * the arrow keys move between them. For a long list use `Select`; for a view
 * switch use `SegmentedControl`.
 */
export function RadioGroup({
  items,
  value,
  onValueChange,
  label,
  name,
  orientation = "vertical",
  disabled,
  className,
}: RadioGroupProps) {
  const generated = useId();
  const groupName = name ?? generated;
  return (
    <Group
      data-ui="radio-group"
      role="radiogroup"
      aria-label={label}
      $horizontal={orientation === "horizontal"}
      className={className}
    >
      {items.map((item) => (
        <Radio
          key={item.value}
          name={groupName}
          value={item.value}
          checked={item.value === value}
          disabled={disabled || item.disabled}
          onChange={() => onValueChange(item.value)}
        >
          {item.label}
        </Radio>
      ))}
    </Group>
  );
}
