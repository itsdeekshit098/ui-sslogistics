"use client";

import { useEffect, useId, type ReactNode } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";
import { ErrorText, FieldLabel, Hint, Optional, Required, Root, Slot } from "./formField.styles";
import type { FormControlProps, FormFieldProps, WideSpan } from "./formField.types";

/**
 * One labelled form control with its hint and error. It replaces the
 * label + control + message markup every form repeated, and gets the wiring
 * right once: the label points at the control, and the hint and error are its
 * accessible description.
 */
export function FormField({
  label,
  wideLabel,
  required,
  optional = false,
  hint,
  error: givenError,
  wideRequired,
  wideAt,
  wideSpan = 2,
  children,
  htmlFor,
  ...props
}: FormFieldProps) {
  const isMobile = useIsMobile();
  const error = !isMobile && wideRequired && typeof givenError === "string" && givenError.endsWith("is required") ? wideRequired : givenError;
  const generatedId = useId();
  const id = htmlFor ?? generatedId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ");

  const control: FormControlProps = {
    id,
    "aria-describedby": describedBy || undefined,
    "aria-invalid": error ? true : undefined,
    "aria-required": required ? true : undefined,
  };

  // An element child (a Combobox, a custom picker) never receives `control`, so tie the
  // message and "required" to it here. Runs after each render, so a later one cannot lose them.
  const linksByHand = typeof children !== "function";
  useEffect(() => {
    if (!linksByHand) return;
    const element = document.getElementById(id);
    if (!element) return;
    const own = (element.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .filter((part) => part && part !== errorId && part !== hintId);
    const next = [...own, ...(describedBy ? describedBy.split(" ") : [])].join(" ");
    if (next) element.setAttribute("aria-describedby", next);
    else element.removeAttribute("aria-describedby");
    // Not on a plain button (a date picker), where the attribute has no meaning.
    if (required && (element.tagName !== "BUTTON" || element.hasAttribute("role"))) element.setAttribute("aria-required", "true");
  });

  return (
    <Root data-ui="form-field" $at={wideAt} $span={wideSpan} {...props}>
      <FieldLabel htmlFor={id}>
        {isMobile ? label : (wideLabel ?? label)}
        {required && (
          <>
            {" "}
            <Required aria-hidden="true">*</Required>
          </>
        )}
        {optional && !required && <Optional aria-hidden="true"> (optional)</Optional>}
      </FieldLabel>
      {typeof children === "function" ? children(control) : children}
      {error ? (
        <ErrorText id={errorId} role="alert">
          {error}
        </ErrorText>
      ) : null}
      {hint ? <Hint id={hintId}>{hint}</Hint> : null}
    </Root>
  );
}

/** Anything else in a `wideForm` grid: a warning, a heading, the worked-out total. Adds nothing on a phone. */
export function WideSlot({ at, span = 6, children }: { at: number; span?: WideSpan; children: ReactNode }) {
  return (
    <Slot $at={at} $span={span}>
      {children}
    </Slot>
  );
}
