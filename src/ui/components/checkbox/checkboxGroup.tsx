"use client";

import { useId } from "react";
import { useControllableState } from "../../hooks/useControllableState";
import { GroupHeading, Note, WithNote } from "../../styles/choice";
import { Checkbox } from "./checkbox";
import { Box, BoxesHead, BoxGrid, BoxLabel, BoxOption, Choices, Instruction } from "./checkbox.styles";
import type { CheckboxGroupProps } from "./checkbox.types";

const NONE: string[] = [];

/** Tick any number of a few visible options. For a long list use `MultiSelect`. */
export function CheckboxGroup({
  items,
  value,
  defaultValue = NONE,
  onValueChange,
  label,
  showLabel = false,
  hint,
  error,
  orientation = "vertical",
  variant = "list",
  instruction = "Choose all that apply",
  size = "md",
  disabled,
  className,
}: CheckboxGroupProps) {
  const [picked, setPicked] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const noteId = useId();
  const note = error ?? hint;
  // Kept in the order of `items`, not the order they were ticked.
  const set = (changed: string, on: boolean) =>
    setPicked(items.map((i) => i.value).filter((v) => (v === changed ? on : picked.includes(v))));

  if (variant === "boxes") {
    return (
      <WithNote data-ui="checkbox-group" className={className}>
        {(showLabel || instruction) && (
          <BoxesHead aria-hidden>
            {showLabel ? <GroupHeading>{label}</GroupHeading> : <span />}
            {instruction && <Instruction>{instruction}</Instruction>}
          </BoxesHead>
        )}
        <BoxGrid
          role="group"
          aria-label={typeof instruction === "string" ? `${label}. ${instruction}` : label}
          aria-describedby={note ? noteId : undefined}
        >
          {items.map((item) => {
            const on = picked.includes(item.value);
            const off = Boolean(disabled || item.disabled);
            return (
              <BoxOption key={item.value} $on={on} $disabled={off} $error={Boolean(error)}>
                <Box
                  type="checkbox"
                  $size="md"
                  value={item.value}
                  checked={on}
                  disabled={off}
                  aria-invalid={error ? true : undefined}
                  onChange={(e) => set(item.value, e.target.checked)}
                />
                <BoxLabel>{item.label}</BoxLabel>
              </BoxOption>
            );
          })}
        </BoxGrid>
        {note && (
          <Note id={noteId} $error={Boolean(error)} role={error ? "alert" : undefined}>
            {note}
          </Note>
        )}
      </WithNote>
    );
  }

  return (
    <WithNote data-ui="checkbox-group" className={className}>
      {showLabel && <GroupHeading aria-hidden>{label}</GroupHeading>}
      <Choices
        role="group"
        aria-label={label}
        aria-describedby={note ? noteId : undefined}
        $horizontal={orientation === "horizontal"}
      >
        {items.map((item) => (
          <Checkbox
            key={item.value}
            value={item.value}
            size={size}
            hint={item.hint}
            aria-invalid={error ? true : undefined}
            disabled={disabled || item.disabled}
            checked={picked.includes(item.value)}
            onCheckedChange={(on) => set(item.value, on)}
          >
            {item.label}
          </Checkbox>
        ))}
      </Choices>
      {note && (
        <Note id={noteId} $error={Boolean(error)} role={error ? "alert" : undefined}>
          {note}
        </Note>
      )}
    </WithNote>
  );
}
