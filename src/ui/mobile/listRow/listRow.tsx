"use client";

import { forwardRef, isValidElement, type ReactNode } from "react";
import { Badge, type BadgeVariant } from "../../components/badge";
import { CheckIcon, ChevronRightIcon, PhoneIcon } from "../../icons";
import { IconTile } from "../iconTile";
import { Actions, Amount, Aside, Body, Call, Chevron, Line, Main, Root, Side, Tick, Title } from "./listRow.styles";
import type { ListRowLine, ListRowProps } from "./listRow.types";
import { keepParts } from "../../utils/keepParts";

function isLine(line: ListRowLine | ReactNode): line is ListRowLine {
  return typeof line === "object" && line !== null && !isValidElement(line) && "content" in line;
}

function isBlank(content: ReactNode): boolean {
  return content === null || content === undefined || content === false || content === "";
}

function isBadgeShape(badge: ListRowProps["badge"]): badge is { label: ReactNode; variant: BadgeVariant } {
  return typeof badge === "object" && badge !== null && !isValidElement(badge) && "label" in badge;
}

/**
 * One row of a phone list: a tinted icon or initials, the title (16/600) and
 * up to three short lines (14px), the amount and a badge on the right, and,
 * beside the row, its own buttons and a call button. The row is one tap
 * target (a link with `href`, a button with `onClick`); the buttons beside it
 * are siblings, never inside it. Nothing is cut off with "…": text wraps, and
 * only free text is clamped to two lines.
 */
export const ListRow = forwardRef<HTMLDivElement, ListRowProps>(function ListRow(
  {
    icon,
    initials,
    lead,
    tone = "neutral",
    title,
    lines = [],
    amount,
    amountTone = "default",
    aside,
    badge,
    actions,
    callHref,
    callLabel,
    href,
    onClick,
    linkAs,
    chevron,
    current,
    selected,
    disabled = false,
    variant = "default",
    testId,
    ...props
  },
  ref,
) {
  const bare = variant === "bare";
  const menu = variant === "menu";
  const shown = lines
    .map((l) => (isLine(l) ? l : { content: l }))
    .filter((l) => !isBlank(l.content))
    .slice(0, 3);
  const interactive = !disabled && (href != null || onClick != null);
  const choice = selected !== undefined;
  const showChevron = chevron ?? (interactive && !choice && !actions && !callHref && amount == null && !badge);
  const start =
    lead ??
    (icon != null || initials ? <IconTile icon={icon} initials={initials} tone={tone} round={!icon && !!initials} /> : null);

  const content = (
    <>
      {start}
      <Body>
        <Title>{title}</Title>
        {shown.map((l, i) => (
          <Line
            key={i}
            as={isValidElement(l.content) ? "div" : "span"}
            $tone={l.tone ?? "muted"}
            $clamp={!!l.clamp}
          >
            {l.clamp ? l.content : keepParts(l.content)}
          </Line>
        ))}
      </Body>
      {(amount != null || aside != null || badge) && (
        <Side>
          {amount != null && <Amount $tone={amountTone}>{amount}</Amount>}
          {aside != null && <Aside>{aside}</Aside>}
          {badge && (isBadgeShape(badge) ? <Badge variant={badge.variant}>{badge.label}</Badge> : badge)}
        </Side>
      )}
      {showChevron && (
        <Chevron aria-hidden="true">
          <ChevronRightIcon size={18} />
        </Chevron>
      )}
      {choice && (
        <Tick $on={selected} aria-hidden="true">
          {selected && <CheckIcon size={14} />}
        </Tick>
      )}
    </>
  );

  const mainProps = { $bare: bare, $menu: menu, $interactive: interactive, "aria-current": current ? ("true" as const) : undefined };
  let main: ReactNode;
  if (href != null && !disabled) {
    main = (
      <Main as={linkAs ?? "a"} href={href} onClick={onClick} {...mainProps}>
        {content}
      </Main>
    );
  } else if (onClick && !disabled) {
    main = (
      <Main as="button" type="button" onClick={onClick} {...mainProps} {...(choice ? { role: "radio", "aria-checked": selected } : {})}>
        {content}
      </Main>
    );
  } else {
    main = <Main {...mainProps}>{content}</Main>;
  }

  return (
    <Root ref={ref} data-ui="list-row" data-testid={testId} $bare={bare} $menu={menu} $disabled={disabled} $selected={selected} aria-disabled={disabled || undefined} {...props}>
      {main}
      {actions && <Actions>{actions}</Actions>}
      {callHref && (
        <Call href={callHref} aria-label={callLabel ? `Call ${callLabel}` : "Call"}>
          <PhoneIcon size={20} />
        </Call>
      )}
    </Root>
  );
});
