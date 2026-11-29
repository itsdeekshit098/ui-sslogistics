"use client";

import { useId } from "react";
import { useControllableState } from "../../hooks/useControllableState";
import { GroupHeading, Note, WithNote } from "../../styles/choice";
import { Checkbox } from "./checkbox";
import { Choices } from "./checkbox.styles";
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
  size = "md",
  disabled,
  className,
}: CheckboxGroupProps) {
  const [picked, setPicked] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const noteId = useId();
  const note = error ?? hint;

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
            // Kept in the order of `items`, not the order they were ticked.
            onCheckedChange={(on) =>
              setPicked(items.map((i) => i.value).filter((v) => (v === item.value ? on : picked.includes(v))))
            }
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
