"use client";

import { forwardRef, useEffect, useId, useRef } from "react";
import { composeRefs } from "../../utils/composeRefs";
import { useControllableState } from "../../hooks/useControllableState";
import { HiddenText, Note, WithNote } from "../../styles/choice";
import { Box, Wrapper } from "./checkbox.styles";
import type { CheckboxProps } from "./checkbox.types";

/**
 * A native checkbox, so forms, focus and keyboard behave as expected, drawn in
 * the library's look. Works controlled (`checked` + `onCheckedChange`) or
 * uncontrolled (`defaultChecked`). `indeterminate` shows the dash for a
 * partly-selected group; it is visual only and clears on the next click.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    checked,
    defaultChecked = false,
    onCheckedChange,
    indeterminate = false,
    disabled,
    size = "md",
    hint,
    error,
    hiddenLabel = false,
    readOnly = false,
    children,
    className,
    ...props
  },
  ref,
) {
  const [isChecked, setChecked] = useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });
  const inner = useRef<HTMLInputElement>(null);

  // `indeterminate` is a DOM property, not an HTML attribute.
  useEffect(() => {
    if (inner.current) inner.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const noteId = useId();
  const note = error ?? hint;

  const field = (
    <Wrapper data-ui="checkbox" $disabled={!!disabled} className={className}>
      <Box
        {...props}
        ref={composeRefs(ref, inner)}
        type="checkbox"
        checked={isChecked}
        disabled={disabled}
        $size={size}
        aria-readonly={readOnly || undefined}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={note ? noteId : props["aria-describedby"]}
        // A native checkbox ignores `readOnly`; not saving the change makes React put it back.
        onChange={(event) => {
          if (!disabled && !readOnly) setChecked(event.target.checked);
        }}
      />
      {hiddenLabel ? <HiddenText>{children}</HiddenText> : children}
    </Wrapper>
  );

  if (!note) return field;
  return (
    <WithNote>
      {field}
      <Note id={noteId} $error={Boolean(error)} role={error ? "alert" : undefined}>
        {note}
      </Note>
    </WithNote>
  );
});
