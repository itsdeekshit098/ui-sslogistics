"use client";

import { forwardRef, useState } from "react";
import { composeRefs } from "../../utils/composeRefs";
import { useControllableState } from "../../hooks/useControllableState";
import { Popover } from "../popover";
import { Trigger, TrailingIcon, Value, Wrapper } from "../datePicker/datePicker.styles";
import { formatMonthShort, parseISOMonth } from "../datePicker/datePicker.utils";
import { MonthCalendar } from "./monthCalendar";
import type { MonthPickerProps } from "./monthPicker.types";

/**
 * Choose a month and year, e.g. for attendance or salary periods. The value is
 * a "YYYY-MM" string (or null). Replaces the browser's own month control, which
 * not every browser supports.
 */
export const MonthPicker = forwardRef<HTMLButtonElement, MonthPickerProps>(function MonthPicker(
  {
    value,
    defaultValue = null,
    onValueChange,
    min,
    max,
    currentMonth,
    placeholder = "Select month",
    clearable = false,
    invalid = false,
    disabled,
    onClick,
    ...props
  },
  ref,
) {
  const [month, setMonth] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const selected = parseISOMonth(month) ? month : null;

  const choose = (iso: string | null) => {
    setMonth(iso);
    setOpen(false);
    anchor?.focus({ preventScroll: true });
  };

  return (
    <Wrapper data-ui="month-picker">
      <Trigger
        {...props}
        ref={composeRefs(ref, setAnchor)}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        // A button can't be "required" to a screen reader; the label's star and the error say it.
        aria-required={undefined}
        aria-invalid={invalid || props["aria-invalid"] || undefined}
        $empty={!selected}
        $invalid={invalid}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) setOpen((o) => !o);
        }}
      >
        <Value>{selected ? formatMonthShort(selected) : placeholder}</Value>
        <TrailingIcon size={16} />
      </Trigger>

      <Popover open={open && !disabled} onOpenChange={setOpen} anchor={anchor} width={288}>
        <MonthCalendar
          value={selected}
          currentMonth={currentMonth}
          min={min}
          max={max}
          clearable={clearable}
          onSelect={choose}
        />
      </Popover>
    </Wrapper>
  );
});
