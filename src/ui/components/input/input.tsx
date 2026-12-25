"use client";

import { forwardRef, useRef, useState, type ChangeEvent, type WheelEventHandler } from "react";
import { XIcon } from "../../icons";
import { Spinner } from "../spinner";
import { Adornment, ClearButton, InnerInput, InputBox, StyledInput } from "./input.styles";
import type { InputProps } from "./input.types";

/** Empties a field the way typing would, so React's `onChange` runs for controlled and uncontrolled fields alike. */
function emptyField(input: HTMLInputElement) {
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setValue?.call(input, "");
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    type,
    onWheel,
    prefix,
    suffix,
    icon,
    trailingIcon,
    clearable = false,
    onClear,
    loading = false,
    inputClassName,
    fieldSize,
    clearLabel = "Clear",
    clearTestId,
    className,
    onChange,
    ...props
  },
  ref,
) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  // Whether an uncontrolled field has text, for showing the × button. A controlled one is read from `value`.
  const [typedText, setTypedText] = useState(() => String(props.defaultValue ?? "") !== "");

  // Stop a scroll over a focused number field from silently changing its value.
  const handleWheel: WheelEventHandler<HTMLInputElement> = (event) => {
    if (type === "number") event.currentTarget.blur();
    onWheel?.(event);
  };

  const decorated =
    prefix != null || suffix != null || icon != null || trailingIcon != null || clearable || loading;

  if (!decorated) {
    return (
      <StyledInput
        ref={ref}
        data-ui="input"
        $fieldSize={fieldSize}
        type={type}
        onWheel={handleWheel}
        className={className ?? inputClassName}
        onChange={onChange}
        {...props}
      />
    );
  }

  const setRefs = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const hasText = props.value !== undefined ? String(props.value ?? "") !== "" : typedText;
  const showClear = clearable && hasText && !props.disabled && !props.readOnly;

  return (
    <InputBox
      data-ui="input"
      className={className}
      $disabled={Boolean(props.disabled)}
      $fieldSize={fieldSize}
      // A click on the box (an icon, the padding) puts the cursor in the field.
      onMouseDown={(event) => {
        if (event.target !== inputRef.current && !(event.target as HTMLElement).closest("button")) {
          event.preventDefault();
          inputRef.current?.focus();
        }
      }}
    >
      {icon != null && (
        <Adornment aria-hidden $leadingIcon>
          {icon}
        </Adornment>
      )}
      {prefix != null && <Adornment $text>{prefix}</Adornment>}
      <InnerInput
        ref={setRefs}
        $ownClear={clearable}
        type={type}
        onWheel={handleWheel}
        className={inputClassName}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          setTypedText(event.target.value !== "");
          onChange?.(event);
        }}
        {...props}
      />
      {suffix != null && <Adornment $text>{suffix}</Adornment>}
      {showClear && (
        <ClearButton
          type="button"
          data-ui="input-clear"
          aria-label={clearLabel}
          data-testid={clearTestId}
          onClick={() => {
            if (inputRef.current) {
              emptyField(inputRef.current);
              inputRef.current.focus();
            }
            onClear?.();
          }}
        >
          <XIcon size={14} />
        </ClearButton>
      )}
      {loading && (
        <Adornment aria-hidden>
          <Spinner size="sm" />
        </Adornment>
      )}
      {trailingIcon != null && <Adornment aria-hidden>{trailingIcon}</Adornment>}
    </InputBox>
  );
});
