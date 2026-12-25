"use client";

import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Count, Segment, Thumb, Track } from "./segmentedControl.styles";
import type { SegmentedControlProps } from "./segmentedControl.types";

/**
 * A single-select filter group (All / Active / Closed, …) — visually
 * distinct from action buttons on purpose. The list pages used to render
 * these as <Button variant="default"> when active, which put a filter
 * chip at the same visual weight as "New Loan," the actual primary action
 * on the page. `role="radiogroup"` because this narrows a list rather than
 * switching between separate panels (that's what Tabs is for).
 */
export function SegmentedControl({
  items,
  value,
  onValueChange,
  className,
  idPrefix = "segmented",
  disabled = false,
  size,
  fullWidth,
  "aria-label": ariaLabel,
}: SegmentedControlProps) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number; still: boolean } | null>(null);
  const lastValue = useRef<string | null>(null);

  // Measure the selected segment so the phone's sliding card can sit under it.
  // A new value slides; the first placement and a resize land without moving.
  // Labels and counts change a segment's width, so they re-measure too.
  const layoutKey = items.map((item) => `${item.key}:${item.count ?? ""}`).join("|");
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const place = (still: boolean) => {
      const node = refs.current[value];
      if (!node) {
        setThumb(null);
        return;
      }
      const x = node.getBoundingClientRect().left - track.getBoundingClientRect().left - track.clientLeft;
      const w = node.getBoundingClientRect().width;
      setThumb((prev) =>
        prev && Math.abs(prev.x - x) < 0.5 && Math.abs(prev.w - w) < 0.5 && prev.still === still ? prev : { x, w, still },
      );
    };
    place(lastValue.current === null || lastValue.current === value);
    lastValue.current = value;
    if (typeof ResizeObserver === "undefined") return;
    // The observer reports once as it starts; that is not a resize.
    let started = false;
    const observer = new ResizeObserver(() => {
      if (started) place(true);
      started = true;
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, [value, layoutKey]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
      // The arrows move among the segments that can be picked.
      const enabled = items.filter((item) => !item.disabled);
      const at = enabled.findIndex((item) => item.key === items[index].key);
      let next: (typeof items)[number] | undefined;
      switch (e.key) {
        case "ArrowRight":
        case "ArrowDown":
          next = enabled[(at + 1) % enabled.length];
          break;
        case "ArrowLeft":
        case "ArrowUp":
          next = enabled[(at - 1 + enabled.length) % enabled.length];
          break;
        case "Home":
          next = enabled[0];
          break;
        case "End":
          next = enabled[enabled.length - 1];
          break;
        default:
          return;
      }
      e.preventDefault();
      if (!next) return;
      onValueChange(next.key);
      refs.current[next.key]?.focus();
    },
    [items, onValueChange],
  );

  return (
    <Track
      ref={trackRef}
      data-ui="segmented-control"
      data-thumb={thumb && thumb.w > 0 ? (thumb.still ? "still" : "on") : undefined}
      role="radiogroup"
      aria-label={ariaLabel}
      className={className}
      $fullWidth={fullWidth}
    >
      {thumb && <Thumb $x={thumb.x} $w={thumb.w} />}
      {items.map((item, index) => {
        const isActive = item.key === value;
        return (
          <Segment
            key={item.key}
            ref={(node) => {
              refs.current[item.key] = node;
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            id={`${idPrefix}-${item.key}`}
            tabIndex={isActive ? 0 : -1}
            disabled={disabled || item.disabled}
            $size={size}
            $fullWidth={fullWidth}
            onClick={() => onValueChange(item.key)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            $active={isActive}
          >
            {item.icon}
            {item.label}
            {item.count != null && (
              <Count $active={isActive} $warning={item.countTone === "warning"}>
                {item.count}
              </Count>
            )}
          </Segment>
        );
      })}
    </Track>
  );
}
