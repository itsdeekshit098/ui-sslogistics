"use client";

import { useState } from "react";
import { BottomSheet } from "../../components/bottomSheet";
import { Button } from "../../components/button";
import { Popover } from "../../components/popover";
import { useIsMobile } from "../../hooks/useIsMobile";
import { Trigger, TrailingIcon } from "../../components/datePicker/datePicker.styles";
import { RangeCalendar, rangeCount, rangeLabel, type DateRange } from "../rangeCalendar";
import { Chosen, Count, Days, PanelFoot, Panel, Sheet } from "./dateRangeField.styles";
import type { DateRangeFieldProps } from "./dateRangeField.types";

/**
 * A first and last day in one field. It opens one calendar, in a sheet on a
 * phone and under the field on a wider screen: tap the first day, then the last. The days are taken only when
 * "Use these dates" is pressed; closing it leaves them as they were.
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
  const isMobile = useIsMobile();
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | null>(value);

  const use = () => {
    if (draft) onValueChange(draft);
    setOpen(false);
    anchor?.focus({ preventScroll: true });
  };
  const calendar = (
    <Sheet>
      <RangeCalendar value={draft} onValueChange={setDraft} today={today} min={min} max={max} />
      <Chosen aria-live="polite">
        <Days>{draft ? rangeLabel(draft, today) : "No days chosen yet"}</Days>
        {draft && <Count>{rangeCount(draft)}</Count>}
      </Chosen>
    </Sheet>
  );

  return (
    <>
      <Trigger
        {...props}
        ref={setAnchor}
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
          setOpen((o) => isMobile || !o);
        }}
      >
        <Days>{value ? rangeLabel(value, today) : placeholder}</Days>
        <TrailingIcon size={16} />
      </Trigger>
      {isMobile ? (
        <BottomSheet
          open={open}
          onClose={() => setOpen(false)}
          title={title}
          description="Tap the first day, then the last"
          footer={
            <Button size="lg" fullWidth disabled={!draft} onClick={use}>
              Use these dates
            </Button>
          }
        >
          {calendar}
        </BottomSheet>
      ) : (
        <Popover open={open} onOpenChange={setOpen} anchor={anchor} placement="bottom-start" role="dialog" aria-label={title}>
          <Panel>
            {calendar}
            <PanelFoot>
              <Count>Click the first day, then the last</Count>
              <Button size="sm" disabled={!draft} onClick={use}>
                Use these dates
              </Button>
            </PanelFoot>
          </Panel>
        </Popover>
      )}
    </>
  );
}
