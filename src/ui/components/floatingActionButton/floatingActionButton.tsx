"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PlusIcon } from "../../icons";
import { Spinner } from "../spinner";
import { useAccent } from "./accentContext";
import { BarAction, BarCount, BarIconButton, BarReason, BarSlot, Corner, Fab, Reason } from "./floatingActionButton.styles";
import type { FloatingActionButtonProps, PhoneBarButtonProps } from "./floatingActionButton.types";

/**
 * The id of the element in the app's phone top bar that takes the page's
 * main action. When it is on screen the action is drawn there as a small
 * labelled button ("+ New booking"); otherwise it floats in the corner.
 */
export const PHONE_BAR_ACTIONS_ID = "phone-bar-actions";

/** The phone top bar's action slot, once it is in the page. */
function usePhoneBarSlot(): HTMLElement | null {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const find = () => document.getElementById(PHONE_BAR_ACTIONS_ID);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the slot lives outside React's tree for this component
    setSlot(find());
    // The bar can mount after the page (it waits for the phone check), and
    // goes away on screens without one, so keep watching.
    const observer = new MutationObserver(() => setSlot(find()));
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  return slot;
}

/**
 * The page's main "create" action on phones: a labelled button in the top
 * bar, or a floating "+" in the bottom-right corner when there is no bar. Always on screen — it used to slide away on
 * scroll-down, which read as the button disappearing just when needed.
 * Icon-only to keep content visible beneath it; the label stays as the
 * accessible name (and title) for screen readers. Hidden (via globals.css)
 * while an empty state with its own call to action is on screen.
 */
export function FloatingActionButton({
  label,
  onClick,
  icon,
  disabled,
  disabledReason,
  testId,
  accent: accentProp,
}: FloatingActionButtonProps) {
  const [showReason, setShowReason] = useState(false);
  // An explicit `accent` wins; otherwise the module colour the app provided.
  const providedAccent = useAccent();
  const accent = accentProp ?? providedAccent;
  const [mounted, setMounted] = useState(false);
  const slot = usePhoneBarSlot();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!showReason) return;
    const t = setTimeout(() => setShowReason(false), 3500);
    return () => clearTimeout(t);
  }, [showReason]);

  // With a reason to explain, the button stays tappable (aria-disabled) so
  // the tap can reveal it; without one it is simply disabled.
  const explainable = disabled && !!disabledReason;

  // Portalled to <body>: pages wrap their content in an enter animation, and a
  // transformed ancestor turns `position: fixed` into "fixed to that
  // container" — the button then drifted with the page instead of staying
  // in the corner.
  if (!mounted) return null;

  const handleClick = () => (disabled ? explainable && setShowReason(true) : onClick());

  if (slot) {
    return createPortal(
      <>
        <BarAction
          type="button"
          data-ui="bar-action"
          data-testid={testId}
          onClick={handleClick}
          disabled={disabled && !explainable}
          aria-disabled={disabled || undefined}
          $disabled={!!disabled}
        >
          {icon === undefined ? <PlusIcon size={18} /> : icon}
          {label}
        </BarAction>
        {showReason && disabledReason && <BarReason role="status">{disabledReason}</BarReason>}
      </>,
      slot,
    );
  }

  return createPortal(
    <Corner data-ui="floating-action-button">
      {showReason && disabledReason && <Reason role="status">{disabledReason}</Reason>}
      <Fab
        type="button"
        data-testid={testId}
        onClick={handleClick}
        disabled={disabled && !explainable}
        aria-disabled={disabled || undefined}
        aria-label={label}
        title={label}
        $accent={accent}
        $disabled={!!disabled}
      >
        {icon ?? <PlusIcon size={24} />}
      </Fab>
    </Corner>,
    document.body,
  );
}

/**
 * An icon button at the end of the phone top bar ("⋯ More actions" on a
 * record's page). Drawn only while that bar is on screen; elsewhere the page
 * shows the same actions its own way, so this renders nothing.
 */
export function PhoneBarButton({ label, icon, testId, count, loading = false, disabled, ref, ...rest }: PhoneBarButtonProps) {
  const slot = usePhoneBarSlot();
  if (!slot) return null;
  return createPortal(
    <BarIconButton
      data-ui="bar-icon"
      {...rest}
      ref={ref as React.Ref<HTMLButtonElement>}
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-label={label}
      title={label}
      data-testid={testId}
    >
      {loading ? <Spinner size="sm" /> : icon}
      {count ? <BarCount aria-hidden="true">{count}</BarCount> : null}
    </BarIconButton>,
    slot,
  );
}

/**
 * Any small control placed in the phone top bar, beside its title (the
 * Day / Month switch on Attendance). Drawn only while that bar is on screen;
 * elsewhere the page shows the control itself, so this renders nothing.
 */
export function PhoneBarSlot({ children }: { children: React.ReactNode }) {
  const slot = usePhoneBarSlot();
  if (!slot) return null;
  return createPortal(<BarSlot data-ui="bar-slot">{children}</BarSlot>, slot);
}
