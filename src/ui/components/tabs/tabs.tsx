"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { revealHorizontally, useScrollFade } from "../../hooks/useScrollFade";
import { ChevronLeftIcon, ChevronRightIcon } from "../../icons";
import { Badge, Frame, ScrollButton, Slider, Tab, Track } from "./tabs.styles";
import type { TabItem, TabsProps } from "./tabs.types";

/** How much of the visible strip one press of a scroll button moves. */
const SCROLL_STEP = 0.7;

/**
 * Underlined tabs for switching between panels. To narrow a list use
 * <SegmentedControl>, which looks like buttons on purpose.
 *
 * The line slides to the selected tab. A strip too wide for its container
 * fades at the edge, and on desktop gets a scroll button at each end.
 *
 * Follows the WAI-ARIA tabs pattern with manual activation: arrows move focus,
 * Enter/Space selects, so keyboard users aren't forced through every panel's
 * data fetch on their way to the one they want.
 *
 * Renders only the tab strip; the caller renders the active panel and spreads
 * `tabPanelProps(value, idPrefix)` on it.
 */
export function Tabs({
  items,
  value,
  onValueChange,
  className,
  idPrefix = "tabs",
  size,
  fullWidth,
  divider = true,
}: TabsProps) {
  const tabRefs = useRef<Record<string, HTMLElement | null>>({});
  const { ref: listRef, el: listEl, edges, refresh: refreshFade } = useScrollFade();
  const [slider, setSlider] = useState<{ x: number; width: number } | null>(null);
  const keys = items.map((item) => item.key).join("|");
  const overflowing = edges.left || edges.right;

  // Measured on every size change, because a count arriving widens its tab and
  // shifts the ones after it. The observer also reports once when it starts.
  useEffect(() => {
    if (!listEl) return;
    const measure = () => {
      const tab = tabRefs.current[value];
      const next = tab?.offsetWidth ? { x: tab.offsetLeft, width: tab.offsetWidth } : null;
      setSlider((prev) => (prev?.x === next?.x && prev?.width === next?.width ? prev : next));
      refreshFade();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(listEl);
    for (const key of keys.split("|")) {
      const tab = tabRefs.current[key];
      if (tab) observer.observe(tab);
    }
    return () => observer.disconnect();
  }, [listEl, value, keys, refreshFade]);

  // Keep the selected tab in view (one chosen by arrow key, or restored from
  // state) instead of off the edge.
  useEffect(() => {
    revealHorizontally(listEl, tabRefs.current[value] ?? null);
    refreshFade();
  }, [value, listEl, overflowing, refreshFade]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>, index: number) => {
      const enabled = items.filter((item) => !item.disabled);
      if (enabled.length === 0) return;

      const current = enabled.findIndex((item) => item.key === items[index].key);

      let nextKey: string | null = null;

      switch (event.key) {
        case "ArrowRight":
        case "ArrowDown":
          nextKey = enabled[(current + 1) % enabled.length].key;
          break;
        case "ArrowLeft":
        case "ArrowUp":
          nextKey = enabled[(current - 1 + enabled.length) % enabled.length].key;
          break;
        case "Home":
          nextKey = enabled[0].key;
          break;
        case "End":
          nextKey = enabled[enabled.length - 1].key;
          break;
        case "Enter":
        case " ":
          event.preventDefault();
          onValueChange(items[index].key);
          return;
        default:
          return;
      }

      event.preventDefault();
      tabRefs.current[nextKey]?.focus();
    },
    [items, onValueChange],
  );

  const handleClick = (event: MouseEvent<HTMLElement>, item: TabItem) => {
    if (item.href) {
      // A modified click is the browser's: open in a new tab or window.
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
    }
    onValueChange(item.key);
  };

  const scrollByStep = (direction: -1 | 1) =>
    listEl?.scrollBy({ left: direction * listEl.clientWidth * SCROLL_STEP, behavior: "smooth" });

  return (
    <Frame data-ui="tabs" className={className} $divider={divider}>
      {overflowing && (
        // Pointer only: the arrow keys already reach every tab.
        <ScrollButton type="button" tabIndex={-1} aria-label="Scroll tabs left" disabled={!edges.left} onClick={() => scrollByStep(-1)}>
          <ChevronLeftIcon size={16} />
        </ScrollButton>
      )}
      <Track ref={listRef} role="tablist" aria-orientation="horizontal" $fadeLeft={edges.left} $fadeRight={edges.right}>
        {items.map((item, index) => {
          const isActive = item.key === value;
          const isLink = Boolean(item.href) && !item.disabled;

          return (
            <Tab
              key={item.key}
              ref={(node: HTMLElement | null) => {
                tabRefs.current[item.key] = node;
              }}
              {...(isLink ? { as: "a" as const, href: item.href } : { type: "button" as const })}
              role="tab"
              id={`${idPrefix}-tab-${item.key}`}
              aria-selected={isActive}
              aria-controls={`${idPrefix}-panel-${item.key}`}
              // Only the active tab is in the tab order; arrows move within the
              // strip, so Tab jumps straight past it to the panel content.
              tabIndex={isActive ? 0 : -1}
              disabled={item.disabled}
              onClick={(event: MouseEvent<HTMLElement>) => handleClick(event, item)}
              onKeyDown={(event: KeyboardEvent<HTMLElement>) => handleKeyDown(event, index)}
              $size={size}
              $fullWidth={fullWidth}
              $active={isActive}
              $slider={slider !== null}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge != null && (
                <Badge $active={isActive} $tone={item.badgeTone ?? "neutral"}>
                  {item.badge}
                </Badge>
              )}
              {item.trailingIcon}
            </Tab>
          );
        })}
        {slider && <Slider aria-hidden="true" $x={slider.x} $width={slider.width} />}
      </Track>
      {overflowing && (
        <ScrollButton type="button" tabIndex={-1} aria-label="Scroll tabs right" disabled={!edges.right} onClick={() => scrollByStep(1)}>
          <ChevronRightIcon size={16} />
        </ScrollButton>
      )}
    </Frame>
  );
}
