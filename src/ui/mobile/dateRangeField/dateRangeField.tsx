"use client";

import { useState } from "react";
import { BottomSheet } from "../../components/bottomSheet";
import { Button } from "../../components/button";
import { Trigger, TrailingIcon } from "../../components/datePicker/datePicker.styles";
import { RangeCalendar, rangeCount, rangeLabel, type DateRange } from "../rangeCalendar";
import { Chosen, Count, Days, Sheet } from "./dateRangeField.styles";
import type { DateRangeFieldProps } from "./dateRangeField.types";

/**
 * A first and last day in one field on a phone. It opens a sheet with one
 * calendar: tap the first day, then the last. The days are taken only when
 * "Use these dates" is pressed; closing the sheet leaves them as they were.
 */
export function DateRangeField({
  value,
  onValueChange,
  today,
  title,
  min,
  max,
  placeholder = "Choose the days",
  disabled,
  invalid = false,
  id,
  testId,
  ...props
}: DateRangeFieldProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | null>(value);

  return (
    <>
      <Trigger
        {...props}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={invalid || undefined}
        data-testid={testId}
        $empty={!value}
        $invalid={invalid}
        onClick={() => {
          setDraft(value);
          setOpen(true);
        }}
      >
        <Days>{value ? rangeLabel(value, today) : placeholder}</Days>
        <TrailingIcon size={16} />
      </Trigger>
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        description="Tap the first day, then the last"
        footer={
          <Button
            size="lg"
            fullWidth
            disabled={!draft}
            onClick={() => {
              if (draft) onValueChange(draft);
              setOpen(false);
            }}
          >
            Use these dates
          </Button>
        }
      >
        <Sheet>
          <RangeCalendar value={draft} onValueChange={setDraft} today={today} min={min} max={max} />
          <Chosen aria-live="polite">
            <Days>{draft ? rangeLabel(draft, today) : "No days chosen yet"}</Days>
            {draft && <Count>{rangeCount(draft)}</Count>}
          </Chosen>
        </Sheet>
      </BottomSheet>
    </>
  );
}
