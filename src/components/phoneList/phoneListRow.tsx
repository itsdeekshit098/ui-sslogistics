"use client";

import { isValidElement, type ReactNode } from "react";
import { Badge, type BadgeProps } from "@ui/components/badge";
import { PhoneIcon } from "@ui/icons";
import { Lead, type LeadTone } from "@/components/phoneDetail";
import { telHref } from "@/lib/format";
import { Amount, Aside, Call, Line, Main, Row, Side, Title, type LineTone } from "./phoneListRow.styled";

/** A line under the title, with a colour when it says something needs doing, or clamped to two lines for free text. */
export interface PhoneLine {
  content: ReactNode;
  tone?: LineTone;
  clamp?: boolean;
}

export interface PhoneListRowProps {
  /** The icon in the tinted square at the start, or a node of its own (a driver's shift bars). */
  icon?: ReactNode;
  tone?: LeadTone;
  lead?: ReactNode;
  title: ReactNode;
  /** Lines under the title; blank ones are dropped. */
  lines?: Array<PhoneLine | ReactNode>;
  amount?: ReactNode;
  amountTone?: "ok" | "bad";
  /** Small text at the top right instead of an amount (a time). */
  aside?: ReactNode;
  badge?: { label: ReactNode; variant: NonNullable<BadgeProps["variant"]> } | null;
  /** A phone number to call from the row's own button. */
  phone?: string | null;
  /** Who the call button calls, for its label. */
  callName?: string;
  testId?: string;
}

function isPhoneLine(line: PhoneLine | ReactNode): line is PhoneLine {
  return typeof line === "object" && line !== null && !isValidElement(line) && "content" in line;
}

/**
 * One row of a phone list: a tinted icon, the title and up to three short
 * lines, the amount and status on the right, and a call button when the
 * record has a phone number. Nothing is cut short except free text, which
 * keeps two lines.
 */
export function PhoneListRow({
  icon,
  tone = "done",
  lead,
  title,
  lines = [],
  amount,
  amountTone,
  aside,
  badge,
  phone,
  callName,
  testId,
}: PhoneListRowProps) {
  const tel = telHref(phone);
  const shown = lines
    .map((l) => (isPhoneLine(l) ? l : { content: l }))
    .filter((l) => l.content !== null && l.content !== undefined && l.content !== false && l.content !== "");
  const hasSide = amount != null || aside != null || !!badge;
  return (
    <Row data-testid={testId}>
      {lead ?? (icon ? <Lead $tone={tone} aria-hidden="true">{icon}</Lead> : null)}
      <Main>
        <Title>{title}</Title>
        {shown.map((l, i) => (
          <Line key={i} as={isValidElement(l.content) ? "div" : undefined} $tone={l.tone ?? "muted"} $clamp={l.clamp}>
            {l.content}
          </Line>
        ))}
      </Main>
      {hasSide && (
        <Side>
          {amount != null && <Amount $tone={amountTone}>{amount}</Amount>}
          {aside != null && <Aside>{aside}</Aside>}
          {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
        </Side>
      )}
      {tel && (
        <Call href={tel} aria-label={callName ? `Call ${callName}` : "Call"}>
          <PhoneIcon size={20} />
        </Call>
      )}
    </Row>
  );
}
