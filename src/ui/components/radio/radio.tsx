"use client";

import { forwardRef, useId } from "react";
import { GroupHeading, Note, WithNote } from "../../styles/choice";
import { Dot, Group, Wrapper } from "./radio.styles";
import type { RadioGroupProps, RadioProps } from "./radio.types";

/** One radio button with its label. Use `RadioGroup` for a set. */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { children, disabled, className, size = "md", hint, ...props },
  ref,
) {
  const hintId = useId();
  const field = (
    <Wrapper data-ui="radio" $disabled={!!disabled} className={className}>
      <Dot
        {...props}
        ref={ref}
        type="radio"
        $size={size}
        disabled={disabled}
        aria-describedby={hint ? hintId : props["aria-describedby"]}
      />
      {children}
    </Wrapper>
  );
  if (!hint) return field;
  return (
    <WithNote>
      {field}
      <Note id={hintId} $error={false}>
        {hint}
      </Note>
    </WithNote>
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
  showLabel = false,
  hint,
  error,
  size,
}: RadioGroupProps) {
  const generated = useId();
  const groupName = name ?? generated;
  const noteId = `${generated}-note`;
  const note = error ?? hint;
  const group = (
    <Group
      data-ui="radio-group"
      role="radiogroup"
      aria-label={label}
      aria-describedby={note ? noteId : undefined}
      aria-invalid={error ? true : undefined}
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
          size={size}
          hint={item.hint}
          aria-invalid={error ? true : undefined}
        >
          {item.label}
        </Radio>
      ))}
    </Group>
  );
  if (!showLabel && !note) return group;
  return (
    <WithNote>
      {showLabel && <GroupHeading aria-hidden>{label}</GroupHeading>}
      {group}
      {note && (
        <Note id={noteId} $error={Boolean(error)} role={error ? "alert" : undefined}>
          {note}
        </Note>
      )}
    </WithNote>
  );
}
