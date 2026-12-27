"use client";

import { useCallback, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import { Box } from "@ui/components/box";
import { HeaderPopover } from "./desktopHeader.styled";

interface TriggerProps {
  ref: (node: HTMLElement | null) => void;
  type: "button";
  onClick: () => void;
  "aria-haspopup": "dialog";
  "aria-expanded": boolean;
}

/**
 * A button in the top bar and the pop-up under it. Opening it puts the focus on
 * its first line; arrows move between lines, Escape or a click outside closes
 * it and Escape gives the focus back to the button. `alignTo` lines it up with
 * another button (the last one, so it sits against the page's edge).
 */
export function HeaderPopup({
  label,
  width,
  alignTo,
  onOpen,
  trigger,
  children,
  testId,
}: {
  label: string;
  width: number;
  alignTo?: HTMLElement | null;
  onOpen?: () => void;
  trigger: (props: TriggerProps) => ReactNode;
  children: (close: () => void) => ReactNode;
  testId: string;
}) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = useCallback(() => setOpen(false), []);
  const focusFirst = useCallback((node: HTMLDivElement | null) => {
    node?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  }, []);

  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const stops = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("a, button"));
    if (stops.length === 0) return;
    e.preventDefault();
    const at = stops.indexOf(document.activeElement as HTMLElement);
    stops[(at + (e.key === "ArrowDown" ? 1 : -1) + stops.length) % stops.length]?.focus();
  };

  // Tab past the last line would leave the pop-up open behind the page.
  const leave = (e: FocusEvent<HTMLDivElement>) => {
    const to = e.relatedTarget as Node | null;
    if (to && !e.currentTarget.contains(to) && !anchor?.contains(to)) close();
  };

  return (
    <>
      {trigger({
        ref: setAnchor,
        type: "button",
        onClick: () => {
          if (!open) onOpen?.();
          setOpen(!open);
        },
        "aria-haspopup": "dialog",
        "aria-expanded": open,
      })}
      <HeaderPopover open={open} onOpenChange={setOpen} anchor={anchor} alignTo={alignTo} placement="bottom-end" width={width} aria-label={label} data-testid={testId}>
        <Box ref={focusFirst} onKeyDown={move} onBlur={leave}>
          {children(close)}
        </Box>
      </HeaderPopover>
    </>
  );
}
