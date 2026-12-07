"use client";

import React, { useEffect, useRef } from "react";
import { CheckIcon } from "@ui/icons";
import { Bar, Detail, Done, Headline, Problem, Row, Summary } from "./phoneActionBar.styled";

export interface PhoneActionBarProps {
  /** Bold first line on the left, such as "2 unsaved changes". */
  headline?: React.ReactNode;
  /** Second, quieter line under it, such as the day the changes are for. */
  detail?: React.ReactNode;
  /** A failure from the last attempt, shown above the buttons. */
  error?: string | null;
  /** Replaces everything with a green confirmation line, such as "Saved". */
  done?: React.ReactNode;
  /** The buttons, on the right. */
  children?: React.ReactNode;
  "data-testid"?: string;
}

/**
 * The phone's bar for pending work (unsaved marks, a selection): docked just
 * above the bottom bar, full width, with what is pending on the left and the
 * buttons, labelled in words, on the right. While it is shown, the page's
 * bottom padding grows by its height, so the last row can always be scrolled
 * clear of it; the row just tapped is scrolled back into view if the bar
 * lands on it.
 *
 * Phone only: render it when `useIsMobile()` is true.
 */
export function PhoneActionBar({
  headline,
  detail,
  error,
  done,
  children,
  "data-testid": testId,
}: PhoneActionBarProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const root = document.documentElement;
    const reserve = () => root.style.setProperty("--m-action-bar", `${bar.offsetHeight}px`);
    reserve();
    // The tap that brought the bar up may have been on a row it now covers.
    const tapped = document.activeElement;
    if (tapped instanceof HTMLElement && !bar.contains(tapped)) {
      tapped.scrollIntoView({ block: "nearest" });
    }
    const watch = new ResizeObserver(reserve);
    watch.observe(bar);
    return () => {
      watch.disconnect();
      root.style.removeProperty("--m-action-bar");
    };
  }, []);

  return (
    <Bar ref={ref} data-testid={testId} data-ui="phone-action-bar">
      {done ? (
        <Done role="status">
          <CheckIcon size={18} />
          {done}
        </Done>
      ) : (
        <>
          {error && <Problem role="alert">{error}</Problem>}
          <Row>
            <Summary>
              {headline && <Headline>{headline}</Headline>}
              {detail && <Detail>{detail}</Detail>}
            </Summary>
            {children}
          </Row>
        </>
      )}
    </Bar>
  );
}
