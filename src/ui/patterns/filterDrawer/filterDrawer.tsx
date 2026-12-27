"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { XIcon } from "../../icons";
import { useEscapeKey } from "../../hooks/useEscapeKey";
import { useSheetExit } from "../../hooks/useSheetExit";
import { useIsMobile } from "../../hooks/useIsMobile";
import { useDragToDismiss } from "../../hooks/useDragToDismiss";
import { media } from "../../tokens/media";
import { keepTabInside } from "../../utils/keepTabInside";
import type { FilterDrawerProps } from "./filterDrawer.types";
import { Backdrop, Body, CloseButton, Footer, FooterButton, Header, Layer, Panel, Title } from "./filterDrawer.styles";

/** Where the drawer is a bottom sheet. */
const SHEET_QUERY = media.phone.replace("@media ", "");

export function FilterDrawer({
  open,
  onClose,
  onApply,
  onClear,
  clearDisabled = false,
  children,
  title = "Filters",
}: FilterDrawerProps) {
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const isMobile = useIsMobile();

  useEscapeKey(onClose, open);

  // Keyboard users start inside the pop-up and return to the button that opened it.
  const shown = open && mounted;
  useEffect(() => {
    if (!shown) return;
    const opener = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [shown]);

  // On a phone it slides away on close, and can be pulled down by its top.
  const exitRef = useSheetExit(SHEET_QUERY);
  useDragToDismiss(panelRef, { enabled: open && mounted, onDismiss: onClose, query: SHEET_QUERY });

  if (!open || !mounted || typeof document === "undefined") return null;

  const drawerContent = (
    <>
      <Backdrop data-ui="filter-drawer-backdrop" onClick={onClose} />

      <Panel ref={panelRef} data-ui="filter-drawer" role="dialog" tabIndex={-1} onKeyDown={keepTabInside} aria-modal="true" aria-label={title}>
        <Header>
          <Title>{title}</Title>
          <CloseButton type="button" onClick={onClose} aria-label="Close filters">
            <XIcon size={20} />
          </CloseButton>
        </Header>

        {/* Body — render filter fields as children */}
        <Body>{children}</Body>

        <Footer>
          {/* The × closes it; the foot's other button clears. */}
          {!onClear && (
            <FooterButton variant="outline" onClick={onClose} data-ui="filter-drawer-close">
              Close
            </FooterButton>
          )}
          {onClear && (
            <FooterButton variant={isMobile ? "outline" : "ghost"} onClick={onClear} disabled={clearDisabled} data-ui="filter-drawer-clear">
              Clear all
            </FooterButton>
          )}
          <FooterButton onClick={onApply}>{isMobile ? "Apply Filters" : "Show results"}</FooterButton>
        </Footer>
      </Panel>
    </>
  );

  return createPortal(<Layer ref={exitRef}>{drawerContent}</Layer>, document.body);
}
