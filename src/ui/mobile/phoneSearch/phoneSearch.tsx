"use client";

import { useEffect, useRef, useState } from "react";
import { PhoneBarButton } from "../../components/floatingActionButton";
import { SearchIcon, XIcon } from "../../icons";
import { Close, Field, Root } from "./phoneSearch.styles";
import type { PhoneSearchProps } from "./phoneSearch.types";

/**
 * A list page's search on a phone: a magnifier in the top bar, and the field
 * only once it is wanted. Tapping the magnifier opens the field and focuses it;
 * leaving it empty folds it away again; text in it keeps it open (a filtered
 * list must show its filter); the × beside it, or Escape, clears it and folds it. On a
 * desktop the field is drawn as before and the magnifier is not drawn.
 */
export function PhoneSearch({ label, active, onCancel, children, testId, disabled }: PhoneSearchProps) {
  const [open, setOpen] = useState(false);
  const shown = open || active;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLElement | null>(null);
  const focusOnOpen = useRef(false);

  const focusField = () => rootRef.current?.querySelector<HTMLInputElement>("input")?.focus();

  useEffect(() => {
    if (shown && focusOnOpen.current) {
      focusOnOpen.current = false;
      focusField();
    }
  }, [shown]);

  const close = () => {
    onCancel();
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <>
      <PhoneBarButton
        ref={buttonRef}
        label={label}
        icon={<SearchIcon size={22} />}
        testId={testId}
        disabled={disabled}
        aria-expanded={shown}
        onClick={() => {
          if (!shown) {
            focusOnOpen.current = true;
            setOpen(true);
          } else if (active) {
            focusField();
          } else {
            setOpen(false);
          }
        }}
      />
      <Root
        ref={rootRef}
        data-ui="phone-search"
        data-open={shown}
        role="search"
        onBlur={(event) => {
          const next = event.relatedTarget as Node | null;
          if (active || (next && (rootRef.current?.contains(next) || buttonRef.current?.contains(next)))) return;
          setOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && shown) {
            event.stopPropagation();
            close();
          }
        }}
      >
        <Field>{children}</Field>
        <Close type="button" aria-label="Close search" onMouseDown={(event) => event.preventDefault()} onClick={close}>
          <XIcon size={22} />
        </Close>
      </Root>
    </>
  );
}
