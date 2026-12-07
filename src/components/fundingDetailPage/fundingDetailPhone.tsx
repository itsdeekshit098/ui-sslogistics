"use client";

import { CalendarIcon, HandCoinsIcon, MoreHorizontalIcon, PencilIcon, PlusIcon, UndoIcon } from "@ui/icons";
import { Badge } from "@ui/components/badge";
import { FloatingActionButton, PhoneBarButton } from "@ui/components/floatingActionButton";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { Menu } from "@ui/components/menu";
import { Money } from "@ui/components/money";
import { Skeleton } from "@ui/components/skeleton";
import { Tabs, tabPanelProps } from "@ui/components/tabs";
import { DataTable } from "@ui/patterns/dataTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { StatCard } from "@ui/patterns/statCard";
import { useState } from "react";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import { formatCurrency, formatDate, formatMonth } from "@/lib/format";
import { todayInIndia } from "@/lib/dateOnly";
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
  Figure,
  Head,
  HeadRow,
  Hint,
  Label,
  Line,
  Main,
  Name,
  Page,
  Panel,
  Row,
  Side,
  Sub,
  TabBody,
  Tiles,
  Title,
} from "@/components/phoneDetail";
import { interestMonthBadge, interestMonthLine, rateWords } from "./fundingDetailPhone.utils";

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
 * history. "Pay interest" sits in the top bar; repaying, borrowing more and
 * changing the rate are behind its "⋯".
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
  const [tab, setTab] = useState("interest");
  const today = todayInIndia();
  const lent = funding.direction === "LENT";
  const open = funding.status === "OPEN";
  const currentRate = rates.length > 0 ? rates[rates.length - 1] : null;
  const rate = rateWords(currentRate, funding.interest_mode);
  const name = lent ? (funding.counterparty?.name ?? "Money lent") : (funding.lenders?.name ?? "Private funding");

  const sub = [
    `Private funding · ${lent ? "lent" : "borrowed"}${rate ? ` at ${rate}` : ""} since ${formatDate(funding.start_date)}`,
    funding.borrower ? `in the name of ${funding.borrower.name}` : null,
    funding.interest_due_day ? `interest on the ${ordinal(funding.interest_due_day)}` : null,
    funding.settled_on ? `settled on ${formatDate(funding.settled_on)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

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
          label: "Reverse",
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
      {canManage && open && (
        <>
          <FloatingActionButton
            label={lent ? "Receive interest" : "Pay interest"}
            icon={null}
            onClick={() => onEntry("INTEREST_PAID", computed.interest_due)}
            testId="funding-pay-interest"
          />
          <Menu
            label="Funding actions"
            items={[
              {
                key: "repay",
                label: lent ? "Recover principal" : "Repay principal",
                icon: <HandCoinsIcon size={18} />,
                onSelect: () => onEntry("PRINCIPAL_REPAID", computed.principal_outstanding),
              },
              {
                key: "more",
                label: lent ? "Lend more" : "Borrow more",
                icon: <PlusIcon size={18} />,
                onSelect: () => onEntry("PRINCIPAL_TAKEN", null),
              },
              { key: "rate", label: "Change rate", icon: <PencilIcon size={18} />, onSelect: onChangeRate },
            ]}
            trigger={(props) => <PhoneBarButton {...props} label="More actions" icon={<MoreHorizontalIcon size={22} />} />}
          />
        </>
      )}

      <Head>
        <HeadRow>
          <Badge variant="info-subtle">{lent ? "Lent out" : "Borrowed"}</Badge>
          <Badge variant={open ? "success-subtle" : "secondary"}>{open ? "Open" : "Settled"}</Badge>
        </HeadRow>
        <Name level={2}>{name}</Name>
        <Sub>{sub}</Sub>
      </Head>

      <LoadingOverlay busy={refreshing}>
        <Panel data-testid="funding-interest-due">
          <Label>{lent ? "Interest to collect now" : "Interest due now"}</Label>
          <Figure $alert={computed.interest_due > 0}>
            <Money value={computed.interest_due} precise />
          </Figure>
          <Hint>
            {formatCurrency(computed.interest_accrued)} accrued since {formatDate(funding.start_date)} ·{" "}
            {formatCurrency(computed.interest_paid)} {lent ? "received" : "paid"}
          </Hint>
        </Panel>
      </LoadingOverlay>

      <Tiles>
        <StatCard
          loading={refreshing}
          title="Principal left"
          value={<Money value={computed.principal_outstanding} />}
          icon={<HandCoinsIcon size={18} />}
        />
        <StatCard
          loading={refreshing}
          title="Interest a month"
          value={<Money value={computed.monthly_interest} precise />}
          icon={<CalendarIcon size={18} />}
        />
      </Tiles>

      <Tabs
        idPrefix="funding-phone"
        items={[
          { key: "interest", label: "Interest" },
          { key: "entries", label: "Entries", badge: entries.length },
          { key: "rates", label: "Rates", badge: rates.length },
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
                <Row data-testid={`entry-${e.id}`} $struck={e.is_reversed}>
                  <Main>
                    <Title $struck={e.is_reversed}>{getFundingEntryTypeLabel(e.entry_type, funding.direction)}</Title>
                    <Line>
                      {[formatDate(e.entry_date), e.reference ?? e.payment_method, e.description].filter(Boolean).join(" · ")}
                    </Line>
                  </Main>
                  <Side>
                    <Amount $struck={e.is_reversed}>
                      <Money value={e.amount} />
                    </Amount>
                    {e.is_reversal && <Badge variant="outline">Reversal</Badge>}
                    {e.is_reversed && <Badge variant="secondary">Reversed</Badge>}
                  </Side>
                </Row>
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
