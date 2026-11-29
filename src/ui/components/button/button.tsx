"use client";

import { forwardRef } from "react";
import { Spinner } from "../spinner";
import { StyledButton, StyledSlot } from "./button.styles";
import type { ButtonProps } from "./button.types";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "default", size = "default", asChild = false, loading = false, disabled, children, ...props },
  ref,
) {
  const styleProps = { $variant: variant, $size: size, "data-ui": "button" };

  if (asChild) {
    // `ref` is typed for a button; the slot hands it to whichever element it renders.
    return (
      <StyledSlot {...styleProps} {...props} ref={ref as never}>
        {children}
      </StyledSlot>
    );
  }
  return (
    <StyledButton {...styleProps} {...props} disabled={disabled || loading} aria-busy={loading || undefined} ref={ref}>
      {loading && <Spinner size="sm" />}
      {children}
    </StyledButton>
  );
});
