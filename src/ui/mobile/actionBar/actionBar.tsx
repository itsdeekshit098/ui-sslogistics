"use client";

import { forwardRef, useEffect, useRef } from "react";
import { CheckIcon } from "../../icons";
import { composeRefs } from "../../utils/composeRefs";
import { Bar, Buttons, Detail, Done, Headline, Problem, Row, Summary } from "./actionBar.styles";
import type { ActionBarProps } from "./actionBar.types";

/**
 * The phone's bar for pending work (unsaved marks, a form's total and Save):
 * a card just above the bottom bar, what is pending on the left and word
 * buttons on the right. While it is shown the page's bottom padding grows by
 * its height (`--m-action-bar`), so the last row can always be scrolled clear
 * of it, and the row just tapped is scrolled back into view if the bar lands
 * on it. Phone only: render it when `useIsMobile()` is true.
 */
export const ActionBar = forwardRef<HTMLDivElement, ActionBarProps>(function ActionBar(
  { summary, detail, primary, secondary, busy = false, error, done, children, testId, "data-testid": legacyTestId, ...props },
  ref,
) {
  const own = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = own.current;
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
    <Bar
      ref={composeRefs(ref, own)}
      data-ui="action-bar"
      data-testid={testId ?? legacyTestId}
      aria-busy={busy || undefined}
      {...props}
    >
      {done ? (
        <Done role="status">
          <CheckIcon size={18} />
          {done}
        </Done>
      ) : (
        <>
          {error && <Problem role="alert">{error}</Problem>}
          <Row>
            {(summary != null || detail != null) && (
              <Summary>
                {summary != null && <Headline>{summary}</Headline>}
                {detail != null && <Detail>{detail}</Detail>}
              </Summary>
            )}
            {(secondary != null || children != null || primary != null) && (
              // With nothing to say on the left, the buttons share the bar's width.
              <Buttons $fill={summary == null && detail == null}>
                {secondary}
                {children}
                {primary}
              </Buttons>
            )}
          </Row>
        </>
      )}
    </Bar>
  );
});
