"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { XIcon } from "../../icons";
import { useEscapeKey } from "../../hooks/useEscapeKey";
import { useSheetExit } from "../../hooks/useSheetExit";
import { useDragToDismiss } from "../../hooks/useDragToDismiss";
import { media } from "../../tokens/media";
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

  useEscapeKey(onClose, open);

  // On a phone it slides away on close, and can be pulled down by its top.
  const exitRef = useSheetExit(SHEET_QUERY);
  useDragToDismiss(panelRef, { enabled: open && mounted, onDismiss: onClose, query: SHEET_QUERY });

  if (!open || !mounted || typeof document === "undefined") return null;

  const drawerContent = (
    <>
      <Backdrop data-ui="filter-drawer-backdrop" onClick={onClose} />

      <Panel ref={panelRef} data-ui="filter-drawer" role="dialog" aria-modal="true" aria-label={title}>
        <Header>
          <Title>{title}</Title>
          <CloseButton type="button" onClick={onClose} aria-label="Close filters">
            <XIcon size={20} />
          </CloseButton>
        </Header>

        {/* Body — render filter fields as children */}
        <Body>{children}</Body>

        <Footer>
          {/* The × closes it; on a phone the foot's other button clears instead. */}
          <FooterButton variant="outline" onClick={onClose} data-ui="filter-drawer-close">
            Close
          </FooterButton>
          {onClear && (
            <FooterButton variant="outline" onClick={onClear} disabled={clearDisabled} data-ui="filter-drawer-clear">
              Clear all
            </FooterButton>
          )}
          <FooterButton onClick={onApply}>Apply Filters</FooterButton>
        </Footer>
      </Panel>
    </>
  );

  return createPortal(<Layer ref={exitRef}>{drawerContent}</Layer>, document.body);
}
