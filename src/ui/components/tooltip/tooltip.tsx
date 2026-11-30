"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useControllableState } from "../../hooks/useControllableState";
import { useEscapeKey } from "../../hooks/useEscapeKey";
import { useOutsideClick } from "../../hooks/useOutsideClick";
import type { TooltipProps } from "./tooltip.types";
import { Beak, Bubble, Trigger } from "./tooltip.styles";
import { computeTooltipCoords, normaliseTriggers, type TooltipCoords } from "./tooltip.utils";

const FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]";

export function Tooltip({
  children,
  content,
  placement,
  position,
  appearance = "inverse",
  size = "md",
  trigger,
  delay = 200,
  closeDelay,
  maxWidth = 250,
  arrow = true,
  interactive = false,
  disabled = false,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
}: TooltipProps) {
  const wantedPlacement = placement ?? position ?? "top";
  const triggers = normaliseTriggers(trigger);
  const hideAfter = closeDelay ?? (interactive ? 150 : 0);

  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  const visible = open && !disabled && Boolean(content);

  // Measured position. `null` until the bubble has been measured, so it is never seen in the wrong place.
  const [coords, setCoords] = useState<TooltipCoords | null>(null);
  // Forget the old position when it closes (adjusting state during render, as React recommends, not in an effect).
  const [wasVisible, setWasVisible] = useState(visible);
  if (wasVisible !== visible) {
    setWasVisible(visible);
    if (!visible) setCoords(null);
  }

  const triggerRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const id = useId();

  const clearTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  };
  const show = (wait: number) => {
    if (disabled || !content) return;
    clearTimer();
    if (wait <= 0) setOpen(true);
    else timerRef.current = setTimeout(() => setOpen(true), wait);
  };
  const hide = (wait = hideAfter) => {
    clearTimer();
    if (wait <= 0) setOpen(false);
    else timerRef.current = setTimeout(() => setOpen(false), wait);
  };

  useEscapeKey(() => hide(0), visible);
  // A click-opened tooltip closes on a click anywhere else.
  useOutsideClick([triggerRef, bubbleRef], () => hide(0), visible && triggers.has("click"));

  useEffect(() => {
    if (!visible) return;

    const update = () => {
      if (!triggerRef.current || !bubbleRef.current) return;
      const bubble = bubbleRef.current.getBoundingClientRect();
      if (bubble.width === 0 || bubble.height === 0) return;
      setCoords(
        computeTooltipCoords(triggerRef.current.getBoundingClientRect(), bubble, wantedPlacement, {
          width: window.innerWidth,
          height: window.innerHeight,
        }),
      );
    };

    update();
    const resizeObserver = new ResizeObserver(update);
    if (bubbleRef.current) resizeObserver.observe(bubbleRef.current);
    if (triggerRef.current) resizeObserver.observe(triggerRef.current);
    window.addEventListener("scroll", update, { passive: true, capture: true });
    window.addEventListener("resize", update, { passive: true });

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [visible, wantedPlacement, content]);

  useEffect(() => clearTimer, []);

  // A screen reader reads the description of the focused element, which is the control inside the wrapper.
  useEffect(() => {
    const control = visible ? triggerRef.current?.querySelector(FOCUSABLE) : null;
    if (!control) return;
    const before = control.getAttribute("aria-describedby");
    control.setAttribute("aria-describedby", before ? `${before} ${id}` : id);
    return () => {
      if (before) control.setAttribute("aria-describedby", before);
      else control.removeAttribute("aria-describedby");
    };
  }, [visible, id]);

  const hover = triggers.has("hover");
  const focus = triggers.has("focus");
  const click = triggers.has("click");

  return (
    <>
      <Trigger
        data-ui="tooltip-trigger"
        ref={triggerRef}
        aria-describedby={visible ? id : undefined}
        onMouseEnter={hover ? () => show(delay) : undefined}
        onMouseLeave={hover ? () => hide() : undefined}
        onFocus={focus ? () => show(delay) : undefined}
        onBlur={
          focus
            ? (event) => {
                // Moving focus into an interactive bubble keeps it open.
                if (interactive && bubbleRef.current?.contains(event.relatedTarget as Node)) return;
                hide(0);
              }
            : undefined
        }
        // Press and hold on a touch screen; with `click` the click itself decides.
        onPointerDown={hover && !click ? () => show(delay) : undefined}
        onPointerUp={hover && !click ? () => hide(0) : undefined}
        onPointerCancel={hover && !click ? () => hide(0) : undefined}
        onClick={click ? () => (visible ? hide(0) : show(0)) : undefined}
      >
        {children}
      </Trigger>
      {visible &&
        createPortal(
          <Bubble
            data-ui="tooltip"
            id={id}
            role="tooltip"
            ref={bubbleRef}
            $top={coords?.top ?? 0}
            $left={coords?.left ?? 0}
            $arrowOffset={coords?.arrowOffset ?? 0}
            $positioned={coords !== null}
            $appearance={appearance}
            $size={size}
            $maxWidth={maxWidth}
            $interactive={interactive}
            onMouseEnter={interactive ? clearTimer : undefined}
            onMouseLeave={interactive && hover ? () => hide() : undefined}
          >
            {content}
            {arrow && <Beak $side={coords?.side ?? "top"} $appearance={appearance} />}
          </Bubble>,
          document.body,
        )}
    </>
  );
}
