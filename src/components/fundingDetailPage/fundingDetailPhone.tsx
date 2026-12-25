"use client";

import { AlertTriangleIcon, CalendarIcon, HandCoinsIcon, ReceiptIcon, UndoIcon } from "@ui/icons";
import { Button } from "@ui/components/button";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { ActionBar } from "@ui/mobile/actionBar";
import { FactList } from "@ui/mobile/factList";
import { ListRow } from "@ui/mobile/listRow";
import { RecordHero } from "@ui/mobile/recordHero";
import { SectionCard } from "@ui/mobile/sectionCard";
import { Struck } from "@/components/loanDetailPage/loanDetailPhone.styled";
import { ActionGrid } from "./fundingDetailPhone.styled";
import { Badge } from "@ui/components/badge";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { Money } from "@ui/components/money";
import { Skeleton } from "@ui/components/skeleton";
import { tabPanelProps } from "@ui/components/tabs";
import { DataTable } from "@ui/patterns/dataTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { StatCard } from "@ui/patterns/statCard";
import { useState } from "react";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import { formatCurrency, formatDate, formatDayMonth, formatMonth } from "@/lib/format";
import { todayInIndia } from "@/lib/dateOnly";
import { ledgerNote } from "@/lib/confirmWords";
import {
  getFundingEntryTypeLabel,
  type Funding,
  type FundingComputation,
  type FundingEntry,
  type FundingEntryType,
  type FundingRate,
  type MonthlyBreakdownRow,
} from "@/components/loansPage/loansPage.types";
import { ordinal } from "@/components/loanDetailPage/loanDetailPhone.utils";
import {
  Amount,
  ErrorText,
  Head,
  HeadRow,
  Hint,
  Label,
  Line,
  Main,
  Page,
  Panel,
  Row,
  Side,
  TabBody,
  Tiles,
  Title,
} from "@/components/phoneDetail";
import { interestMonthBadge, interestMonthLine, rateWords } from "./fundingDetailPhone.utils";

export function entryIcon(type: FundingEntryType, reversal: boolean) {
  if (reversal) return <UndoIcon size={20} />;
  if (type === "INTEREST_PAID") return <ReceiptIcon size={20} />;
  if (type === "PRINCIPAL_REPAID") return <UndoIcon size={20} />;
  return <HandCoinsIcon size={20} />;
}

export function entryTone(type: FundingEntryType): "success" | "primary" | "warning" {
  if (type === "INTEREST_PAID") return "success";
  if (type === "PRINCIPAL_REPAID") return "primary";
  return "warning";
}

export interface FundingDetailPhoneProps {
  funding: Funding;
  computed: FundingComputation;
  entries: FundingEntry[];
  rates: FundingRate[];
  canManage: boolean;
  refreshing: boolean;
  error: string | null;
  onEntry: (type: FundingEntryType, suggested: number | null) => void;
  onChangeRate: () => void;
  onReverse: (entry: FundingEntry) => void;
}

/**
 * A private funding on a phone: the interest due now, what principal is left
 * and what a month costs, then interest by month, the entries and the rate
 * history. Repaying and paying interest, the two done most, stay in the fixed
 * bar; borrowing more and changing the rate are under the head.
 */
export function FundingDetailPhone({
  funding,
  computed,
  entries,
  rates,
  canManage,
  refreshing,
  error,
  onEntry,
  onChangeRate,
  onReverse,
}: FundingDetailPhoneProps) {
  const [tab, setTab] = useState("entries");
  const today = todayInIndia();
  const lent = funding.direction === "LENT";
  const open = funding.status === "OPEN";
  const currentRate = rates.length > 0 ? rates[rates.length - 1] : null;
  const rate = rateWords(currentRate, funding.interest_mode);
  const name = lent ? (funding.counterparty?.name ?? "Money lent") : (funding.lenders?.name ?? "Private funding");


  const months = [...computed.monthly_breakdown].reverse();
  const monthColumns: ColumnDef<MonthlyBreakdownRow>[] = [
    { key: "month", header: "Month", mobile: "title", cell: (row) => formatMonth(row.month) },
  ];

  const entryColumns: ColumnDef<FundingEntry>[] = [
    {
      key: "type",
      header: "Entry",
      mobile: "title",
      cell: (e) => `${getFundingEntryTypeLabel(e.entry_type, funding.direction)} · ${formatCurrency(e.amount)}`,
    },
  ];
  const entryActions: RowAction<FundingEntry>[] = canManage
    ? [
        {
          key: "reverse",
          label: "Undo entry",
          icon: <UndoIcon size={18} />,
          variant: "danger",
          hidden: (e) => e.is_reversed || e.is_reversal,
          onClick: onReverse,
        },
      ]
    : [];

  const rateColumns: ColumnDef<FundingRate>[] = [
    { key: "rate", header: "Rate", mobile: "title", cell: (r) => rateWords(r, funding.interest_mode) ?? "—" },
  ];

  return (
    <Page>
      <LoadingOverlay busy={refreshing}>
        <RecordHero
          testId="funding-head"
          eyebrow={[lent ? "Lent" : "Borrowed", "private", `since ${formatDate(funding.start_date)}`].join(" · ")}
          badge={<Badge variant={open ? "success-subtle" : "secondary"}>{open ? "Open" : "Settled"}</Badge>}
          title={name}
          subtitle={
            [
              funding.borrower ? `in the name of ${funding.borrower.name}` : null,
              funding.interest_due_day ? `interest on the ${ordinal(funding.interest_due_day)}` : null,
              funding.settled_on ? `settled on ${formatDate(funding.settled_on)}` : null,
            ]
              .filter(Boolean)
              .join(" · ") || null
          }
          tiles={[
            { id: "left", value: <Money value={computed.principal_outstanding} />, label: "Principal left" },
            { id: "rate", value: rate ?? "—", label: "Rate now" },
          ]}
          note={
            computed.interest_due > 0.004
              ? {
                  icon: <AlertTriangleIcon size={16} />,
                  content: `Interest ${formatCurrency(computed.interest_due)} ${lent ? "to collect" : "due"}${
                    funding.interest_due_day ? ` on the ${ordinal(funding.interest_due_day)}` : ""
                  }`,
                }
              : null
          }
        />
      </LoadingOverlay>

      {canManage && open && (
        <ActionGrid>
          <Button variant="tonal" onClick={() => onEntry("PRINCIPAL_TAKEN", null)}>
            {lent ? "Lend more" : "Borrow more"}
          </Button>
          <Button variant="tonal" onClick={onChangeRate}>
            Change rate
          </Button>
        </ActionGrid>
      )}
      {canManage && open && (
        <ActionBar testId="funding-actions">
          <Button variant="secondary" onClick={() => onEntry("PRINCIPAL_REPAID", computed.principal_outstanding)}>
            {lent ? "Recover principal" : "Repay principal"}
          </Button>
          <Button onClick={() => onEntry("INTEREST_PAID", computed.interest_due)} data-testid="funding-pay-interest">
            {lent ? "Receive interest" : "Pay interest"}
          </Button>
        </ActionBar>
      )}

      <SectionCard testId="funding-interest-due">
        <FactList
          items={[
            { id: "accrued", label: "Interest so far", value: <Money value={computed.interest_accrued} precise /> },
            { id: "paid", label: lent ? "Interest received" : "Interest paid", value: <Money value={computed.interest_paid} precise />, tone: "success" },
            {
              id: "due",
              label: lent ? "Interest to collect now" : "Interest due now",
              value: <Money value={computed.interest_due} precise />,
              tone: computed.interest_due > 0.004 ? "warning" : "default",
            },
            { id: "month", label: "Interest a month", value: <Money value={computed.monthly_interest} precise /> },
          ]}
        />
      </SectionCard>

      <SegmentedControl
        aria-label="Show"
        idPrefix="funding-phone-tab"
        fullWidth
        items={[
          { key: "entries", label: "Entries", count: entries.length || undefined },
          { key: "interest", label: "By month" },
          { key: "rates", label: "Rates" },
        ]}
        value={tab}
        onValueChange={setTab}
      />
      <TabBody {...tabPanelProps(tab, "funding-phone")}>
        {error && <ErrorText role="alert">{error}</ErrorText>}
        <LoadingOverlay busy={refreshing}>
          {tab === "interest" ? (
            <DataTable
              columns={monthColumns}
              data={months}
              rowKey={(row) => row.month}
              showActions={false}
              emptyMessage="Nothing has accrued yet."
              mobileCard={(row) => {
                const badge = interestMonthBadge(row, today);
                return (
                  <Row data-testid={`interest-${row.month.slice(0, 7)}`}>
                    <Main>
                      <Title>{formatMonth(row.month)}</Title>
                      <Line>{interestMonthLine(row, today)}</Line>
                      {row.interest_paid > 0 && row.interest_balance > 0.004 && (
                        <Line>
                          {formatCurrency(row.interest_paid)} {lent ? "received" : "paid"} · {formatCurrency(row.interest_balance)} left
                        </Line>
                      )}
                    </Main>
                    <Side>
                      <Amount>
                        <Money value={row.interest_accrued} precise />
                      </Amount>
                      {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
                    </Side>
                  </Row>
                );
              }}
            />
          ) : tab === "entries" ? (
            <DataTable
              columns={entryColumns}
              data={entries}
              rowKey={(e) => e.id}
              rowActions={entryActions}
              emptyMessage="No entries yet."
              mobileCard={(e) => (
                <ListRow
                  variant="bare"
                  testId={`entry-${e.id}`}
                  icon={entryIcon(e.entry_type, e.is_reversal)}
                  tone={e.is_reversed || e.is_reversal ? "neutral" : entryTone(e.entry_type)}
                  title={getFundingEntryTypeLabel(e.entry_type, funding.direction)}
                  lines={[
                    [formatDayMonth(e.entry_date), e.reference ?? e.payment_method].filter(Boolean).join(" · "),
                    ledgerNote(e.description) ? { content: ledgerNote(e.description), clamp: true } : null,
                  ]}
                  amount={e.is_reversed ? <Struck><Money value={e.amount} /></Struck> : <Money value={e.amount} />}
                  badge={e.is_reversal ? { label: "Correction", variant: "outline" } : e.is_reversed ? { label: "Undone", variant: "secondary" } : null}
                />
              )}
            />
          ) : (
            <DataTable
              columns={rateColumns}
              data={[...rates].reverse()}
              rowKey={(r) => r.id}
              showActions={false}
              emptyMessage="No rate history yet."
              mobileCard={(r) => (
                <Row>
                  <Main>
                    <Title>{rateWords(r, funding.interest_mode) ?? "—"}</Title>
                    <Line>{[`From ${formatDate(r.effective_from)}`, r.note].filter(Boolean).join(" · ")}</Line>
                  </Main>
                  {r.id === currentRate?.id && (
                    <Side>
                      <Badge variant="secondary">Current</Badge>
                    </Side>
                  )}
                </Row>
              )}
            />
          )}
        </LoadingOverlay>
        {tab === "interest" && months.length > 0 && (
          <Hint>Simple interest, charged day by day on the principal still owed, at the rate in force that day.</Hint>
        )}
      </TabBody>
    </Page>
  );
}

/** The same shapes as the phone funding page while it loads. */
export function FundingDetailPhoneSkeleton() {
  return (
    <Page aria-busy="true" data-testid="funding-phone-skeleton">
      <Head>
        <HeadRow>
          <Skeleton width="4.5rem" height="1.375rem" />
          <Skeleton width="3.5rem" height="1.375rem" />
        </HeadRow>
        <Skeleton block width="12rem" height="1.75rem" />
        <Skeleton block width="16rem" height="1rem" />
      </Head>
      <Panel>
        <Label>Interest due now</Label>
        <Skeleton block width="9rem" height="1.875rem" />
        <Skeleton block width="14rem" height="0.875rem" />
      </Panel>
      <Tiles>
        <StatCard title="Principal left" loading value="" icon={<HandCoinsIcon size={18} />} />
        <StatCard title="Interest a month" loading value="" icon={<CalendarIcon size={18} />} />
      </Tiles>
      <RowsSkeleton rows={4} />
    </Page>
  );
}
