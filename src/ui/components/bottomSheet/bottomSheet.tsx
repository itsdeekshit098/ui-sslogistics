"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { XIcon } from "../../icons";
import { useEscapeKey } from "../../hooks/useEscapeKey";
import { useSheetExit } from "../../hooks/useSheetExit";
import { useDragToDismiss } from "../../hooks/useDragToDismiss";
import { media } from "../../tokens/media";
import { Backdrop, Body, CloseButton, Description, Footer, Handle, HandleRow, Header, Layer, Panel, Title } from "./bottomSheet.styles";
import type { BottomSheetProps } from "./bottomSheet.types";

/**
 * Panel that slides up from the bottom edge — the phone-native replacement
 * for a centered dialog. Sits below --z-modal-overlay (50) so a confirm
 * Modal opened from inside it (e.g. sign-out) stacks on top. One opened while
 * a Modal is already up (a row's "⋯" in a form or paper sheet) sits above it.
 */
/** The sheet slides on screens where it is drawn: phones. */
const SHEET_QUERY = media.phone.replace("@media ", "");

export function BottomSheet({ open, onClose, title, description, children, footer, className }: BottomSheetProps) {
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // Read once as it opens: a dialog opened from the sheet later must still cover it.
  const [overModal, setOverModal] = useState(false);
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) setOverModal(Boolean(document.querySelector('[data-ui="modal-content"]')));
  }, [open]);

  useEscapeKey(onClose, open);

  // Move focus into the sheet while it's open (so keyboard and screen-reader
  // users land in it rather than on the page behind), and hand it back to
  // whatever opened it — the "⋯" or "More" button — on close.
  useEffect(() => {
    if (!open || !mounted) return;
    const opener = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    return () => opener?.focus?.({ preventScroll: true });
  }, [open, mounted]);

  // It slides away on close instead of vanishing, and can be pulled down by its top.
  const exitRef = useSheetExit(SHEET_QUERY);
  useDragToDismiss(panelRef, { enabled: open && mounted, onDismiss: onClose });

  if (!open || !mounted) return null;

  const node = (
    <>
      <Backdrop data-ui="bottom-sheet-backdrop" data-over-modal={overModal || undefined} aria-hidden="true" onClick={onClose} />
      <Panel
        data-ui="bottom-sheet"
        data-over-modal={overModal || undefined}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={className}
      >
        <HandleRow aria-hidden="true">
          <Handle />
        </HandleRow>
        <Header>
          <Title id={titleId}>
            {title}
            {description && <Description>{description}</Description>}
          </Title>
          <CloseButton type="button" onClick={onClose} aria-label="Close">
            <XIcon size={20} />
          </CloseButton>
        </Header>
        <Body>{children}</Body>
        {footer && <Footer data-ui="bottom-sheet-footer">{footer}</Footer>}
      </Panel>
    </>
  );

  return createPortal(<Layer ref={exitRef}>{node}</Layer>, document.body);
}
