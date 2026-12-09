"use client";

import { forwardRef } from "react";
import { Skeleton } from "../../components/skeleton";
import { AlertCircleIcon, ChevronRightIcon } from "../../icons";
import { Alert, AlertButton, Card, Figure, Label, Stat, StatLabel, Stats, StatValue, Top, Value } from "./summaryCard.styles";
import type { SummaryCardProps } from "./summaryCard.types";

/**
 * The money head of a phone list (Loans, Clients, Salaries): a caption, one
 * big figure, two or three small ones under it, and a red line inside the
 * card when something is overdue. Navy by default; it replaces `StatCard`
 * tiles on phones.
 */
export const SummaryCard = forwardRef<HTMLElement, SummaryCardProps>(function SummaryCard(
  { label, value, stats = [], alert, onAlertClick, action, variant = "navy", loading = false, testId, ...props },
  ref,
) {
  return (
    <Card ref={ref} data-ui="summary-card" data-testid={testId} $variant={variant} aria-busy={loading || undefined} {...props}>
      <Top>
        <Figure>
          <Label $variant={variant}>{label}</Label>
          {loading ? <Skeleton width="55%" height="2.375rem" /> : <Value>{value}</Value>}
        </Figure>
        {action}
      </Top>
      {stats.length > 0 && (
        <Stats>
          {stats.map((s) => (
            <Stat key={s.id}>
              <StatLabel $variant={variant}>{s.label}</StatLabel>
              <StatValue $tone={s.tone ?? "default"} $variant={variant}>
                {loading ? <Skeleton width="70%" height="1.25rem" /> : s.value}
              </StatValue>
            </Stat>
          ))}
        </Stats>
      )}
      {alert && !loading && !onAlertClick && (
        <Alert role="status">
          <AlertCircleIcon size={16} />
          {alert}
        </Alert>
      )}
      {alert && !loading && onAlertClick && (
        <AlertButton onClick={onAlertClick} data-testid={testId ? `${testId}-alert` : undefined}>
          <AlertCircleIcon size={16} />
          <span>{alert}</span>
          <ChevronRightIcon size={16} />
        </AlertButton>
      )}
    </Card>
  );
});
