"use client";

import { forwardRef, type ReactNode } from "react";
import { Bar, Centre, CentreCell, Count, Tab, TabIcon, TabLabel } from "./bottomBar.styles";
import type { BottomBarItem, BottomBarProps } from "./bottomBar.types";

/**
 * The phone's main navigation: a floating navy pill with even columns, the
 * current tab lit as a pill, red counts on tabs with work waiting, and an
 * optional raised "+" in the middle. Data and roles come from the caller;
 * the bar only draws them.
 */
export const BottomBar = forwardRef<HTMLElement, BottomBarProps>(function BottomBar(
  { items, centreAction, linkAs, "aria-label": ariaLabel = "Main", testId, ...props },
  ref,
) {
  const tab = (item: BottomBarItem): ReactNode => {
    const count = item.count ?? 0;
    const linkProps = item.href
      ? { as: linkAs ?? "a", href: item.href, onClick: item.onClick }
      : { as: "button" as const, type: "button" as const, onClick: item.onClick };
    return (
      <Tab
        key={item.id}
        {...linkProps}
        $active={!!item.active}
        aria-current={item.active ? "page" : undefined}
        aria-expanded={item.expanded}
        data-testid={item.testId}
      >
        <TabIcon aria-hidden="true">{item.icon}</TabIcon>
        <TabLabel>{item.label}</TabLabel>
        {count > 0 && <Count aria-label={`${count} need attention`}>{count > 99 ? "99+" : count}</Count>}
      </Tab>
    );
  };

  const half = Math.ceil(items.length / 2);
  const columns = items.length + (centreAction ? 1 : 0);

  return (
    <Bar ref={ref} data-ui="bottom-bar" data-testid={testId} aria-label={ariaLabel} $columns={columns} {...props}>
      {items.slice(0, centreAction ? half : items.length).map(tab)}
      {centreAction && (
        <CentreCell>
          <Centre
            as={centreAction.href ? (linkAs ?? "a") : "button"}
            href={centreAction.href}
            type={centreAction.href ? undefined : "button"}
            onClick={centreAction.onClick}
            aria-label={centreAction.label}
            aria-haspopup={centreAction.href ? undefined : "dialog"}
            aria-expanded={centreAction.href ? undefined : !!centreAction.expanded}
            data-testid={centreAction.testId}
          >
            {centreAction.icon}
          </Centre>
        </CentreCell>
      )}
      {centreAction && items.slice(half).map(tab)}
    </Bar>
  );
});
