"use client";

import { useEffect, useId } from "react";
import { ErrorText, FieldLabel, Hint, Required, Root } from "./formField.styles";
import type { FormControlProps, FormFieldProps } from "./formField.types";

/**
 * One labelled form control with its hint and error. It replaces the
 * label + control + message markup every form repeated, and gets the wiring
 * right once: the label points at the control, and the hint and error are its
 * accessible description.
 */
export function FormField({
  label,
  required,
  hint,
  error,
  children,
  htmlFor,
  ...props
}: FormFieldProps) {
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
    if (required) element.setAttribute("aria-required", "true");
  });

  return (
    <Root data-ui="form-field" {...props}>
      <FieldLabel htmlFor={id}>
        {label}
        {required && (
          <>
            {" "}
            <Required aria-hidden="true">*</Required>
          </>
        )}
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
