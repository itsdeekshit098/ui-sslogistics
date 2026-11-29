"use client";

import { forwardRef, useState, type ReactNode } from "react";
import { EyeIcon, EyeOffIcon } from "../../icons";
import type { InputProps } from "../input";
import { Field, Root, Toggle } from "./passwordInput.styles";

export interface PasswordInputProps extends Omit<InputProps, "type" | "suffix" | "trailingIcon" | "clearable" | "loading"> {
  /** Your own icon for the show/hide button, e.g. an animated one. */
  renderToggleIcon?: (shown: boolean) => ReactNode;
}

/** A password field with a button that shows what was typed. */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { renderToggleIcon, className, disabled, ...props },
  ref,
) {
  const [shown, setShown] = useState(false);

  return (
    <Root data-ui="password-input">
      <Field {...props} ref={ref} className={className} disabled={disabled} type={shown ? "text" : "password"} />
      <Toggle
        type="button"
        variant="ghost"
        size="icon"
        disabled={disabled}
        onClick={() => setShown((v) => !v)}
        aria-label={shown ? "Hide password" : "Show password"}
      >
        {renderToggleIcon ? renderToggleIcon(shown) : shown ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
      </Toggle>
    </Root>
  );
});
