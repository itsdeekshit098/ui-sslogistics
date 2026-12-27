"use client";

import { useState } from "react";
import { DeskPage, StatGrid } from "@/components/desktopParts";
import { Note, RowButtons, Struck } from "@/components/loanDetailPage/loanDetailDesktop.styled";
import { ordinal } from "@/components/loanDetailPage/loanDetailPhone.utils";
import { Strong } from "@/components/loansPage/loansDesktop.styled";
import { getFundingEntryTypeLabel, type Funding, type FundingComputation, type FundingEntry, type FundingEntryType, type FundingRate, type MonthlyBreakdownRow } from "@/components/loansPage/loansPage.types";
import { ledgerNote } from "@/lib/confirmWords";
import { formatCurrency, formatDate, formatMonth, paymentMethodLabel } from "@/lib/format";
import { statusLabel } from "@/lib/statusLabels";
import { Alert } from "@ui/components/alert";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { Skeleton } from "@ui/components/skeleton";
import { Tabs, tabPanelProps } from "@ui/components/tabs";
import { TwoLine } from "@ui/components/twoLine";
import { PencilIcon, PlusIcon, UndoIcon } from "@ui/icons";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ListBar, ListBody, ListCard, ListFoot } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RowMenu } from "@ui/patterns/rowMenu";
import { StatCard } from "@ui/patterns/statCard";
import { rateWords } from "./fundingDetailPhone.utils";
import { partyName } from "./fundingForms.utils";

export interface FundingDetailDesktopProps {
  funding: Funding;
  computed: FundingComputation;
  entries: FundingEntry[];
  rates: FundingRate[];
  canManage: boolean;
  refreshing: boolean;
  error: string | null;
  onEntry: (type: FundingEntryType) => void;
  onChangeRate: () => void;
  onUndo: (entry: FundingEntry) => void;
}

/** One private loan from 768px, borrowed or lent: what is due, and how it came to that. */
export function FundingDetailDesktop({ funding, computed, entries, rates, canManage, refreshing, error, onEntry, onChangeRate, onUndo }: FundingDetailDesktopProps) {
  const [tab, setTab] = useState("interest");
  const lent = funding.direction === "LENT";
  const open = funding.status === "OPEN";
  const badge = statusLabel("funding", open ? "open" : "settled");
  const rate = rateWords(rates.at(-1) ?? null, funding.interest_mode);
  const name = partyName(funding);
  const fixed = funding.interest_mode === "FIXED";
  const ahead = computed.interest_due < -0.004;

  const months: ColumnDef<MonthlyBreakdownRow>[] = [
    { key: "month", header: "Month", width: "18%", cell: (row) => <Strong>{formatMonth(row.month)}</Strong> },
    { key: "days", header: "Days", align: "right", width: "8%", cell: (row) => row.days },
    { key: "principal", header: "Principal", align: "right", width: "18%", cell: (row) => formatCurrency(row.average_principal) },
    { key: "rate", header: "Rate", align: "right", width: "12%", cell: (row) => (row.monthly_rate != null ? `${row.monthly_rate}%` : "Fixed") },
    { key: "interest", header: "Interest", align: "right", width: "15%", cell: (row) => formatCurrency(row.interest_accrued) },
    { key: "paid", header: "Paid", align: "right", width: "14%", cell: (row) => (row.interest_paid > 0 ? formatCurrency(row.interest_paid) : "–") },
    { key: "balance", header: "Due after", align: "right", width: "15%", cell: (row) => <Strong>{formatCurrency(row.interest_balance)}</Strong> },
  ];

  const entryName = (entry: FundingEntry) => getFundingEntryTypeLabel(entry.entry_type, funding.direction);
  const entryColumns: ColumnDef<FundingEntry>[] = [
    { key: "date", header: "Date", width: "20%", cell: (entry) => formatDate(entry.entry_date) },
    {
      key: "what",
      header: "What",
      width: "48%",
      cell: (entry) => (
        <TwoLine
          strong
          top={
            <Struck $off={entry.is_reversed}>
              {entryName(entry)}
              {entry.is_reversal ? " · correction" : entry.is_reversed ? " · undone" : ""}
            </Struck>
          }
          sub={[entry.payment_method && paymentMethodLabel(entry.payment_method), entry.reference, ledgerNote(entry.description)].filter(Boolean).join(" · ")}
        />
      ),
    },
    { key: "amount", header: "Amount", align: "right", width: "20%", cell: (entry) => <Struck $off={entry.is_reversed}>{formatCurrency(entry.amount)}</Struck> },
    {
      key: "menu",
      header: "",
      align: "right",
      width: "12%",
      cell: (entry) =>
        canManage && !entry.is_reversed && !entry.is_reversal ? (
          <RowButtons>
            <RowMenu name={`${entryName(entry)}, ${formatDate(entry.entry_date)}`} items={[{ key: "undo", label: "Undo this entry", icon: <UndoIcon size={16} />, tone: "danger", onSelect: () => onUndo(entry) }]} />
          </RowButtons>
        ) : null,
    },
  ];

  const newest = [...rates].reverse();
  const rateColumns: ColumnDef<FundingRate>[] = [
    {
      key: "from",
      header: "From",
      width: "30%",
      cell: (row, index) => (
        <>
          {formatDate(row.effective_from)} {index === 0 && <Badge variant="info-subtle">Now</Badge>}
        </>
      ),
    },
    { key: "rate", header: "Rate", width: "25%", cell: (row) => <Strong>{rateWords(row, funding.interest_mode)}</Strong> },
    { key: "note", header: "Note", cell: (row) => row.note || "–" },
  ];

  return (
    <DeskPage aria-busy={refreshing}>
      <PageHeader
        backHref={`/admin/loans?tab=${lent ? "lent" : "fundings"}`}
        backLabel="Loans"
        title={name}
        badge={<Badge variant={badge.variant}>{badge.label}</Badge>}
        description={[
          lent ? "Money lent" : "Private loan",
          rate,
          `since ${formatDate(funding.start_date)}`,
          funding.borrower && `in the name of ${funding.borrower.name}`,
          !open && funding.settled_on && `settled on ${formatDate(funding.settled_on)}`,
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={
          canManage && open ? (
            <>
              <Button onClick={() => onEntry("INTEREST_PAID")}>{lent ? "Receive interest" : "Pay interest"}</Button>
              <Button variant="outline" onClick={() => onEntry("PRINCIPAL_REPAID")}>
                {lent ? "Get principal back" : "Repay principal"}
              </Button>
              <RowMenu
                name={name}
                data-testid="funding-more"
                items={[
                  { key: "more", label: lent ? "Lend more" : "Borrow more", icon: <PlusIcon size={16} />, onSelect: () => onEntry("PRINCIPAL_TAKEN") },
                  { key: "rate", label: "Change the rate", icon: <PencilIcon size={16} />, onSelect: onChangeRate },
                ]}
              />
            </>
          ) : undefined
        }
      />
      {error && <Alert tone="danger">{error}</Alert>}
      <StatGrid $columns={3} data-testid="funding-figures">
        <StatCard
          icon={null}
          loading={refreshing}
          title={ahead ? "Interest paid ahead" : lent ? "Interest to collect" : "Interest due"}
          value={formatCurrency(Math.abs(computed.interest_due))}
          tone={computed.interest_due > 0.004 ? "critical" : "neutral"}
          subtext={open && funding.interest_due_day ? `Expected on the ${ordinal(funding.interest_due_day)}` : `${formatCurrency(computed.interest_accrued)} charged in all`}
        />
        <StatCard
          icon={null}
          loading={refreshing}
          title="Principal left"
          value={formatCurrency(computed.principal_outstanding)}
          subtext={computed.principal_repaid > 0 ? `${formatCurrency(computed.principal_repaid)} repaid` : "Nothing repaid yet"}
        />
        <StatCard icon={null} loading={refreshing} title={lent ? "Total to collect" : "Total owed"} value={formatCurrency(computed.total_due)} subtext={`${formatCurrency(computed.interest_accrued)} interest since the start`} />
      </StatGrid>

      <ListCard>
        <ListBar
          tabs
          tools={
            tab === "rates" && canManage && open ? (
              <Button variant="ghost" size="sm" onClick={onChangeRate}>
                Change the rate
              </Button>
            ) : undefined
          }
        >
          <Tabs
            idPrefix="funding-detail"
            divider={false}
            value={tab}
            onValueChange={setTab}
            items={[
              { key: "interest", label: "Interest by month" },
              { key: "entries", label: "Entries", badge: entries.length },
              { key: "rates", label: "Rate changes", badge: rates.length },
            ]}
          />
        </ListBar>
        <LoadingOverlay busy={refreshing} {...tabPanelProps(tab, "funding-detail")}>
          {tab === "interest" ? (
            computed.monthly_breakdown.length === 0 ? (
              <EmptyState title="No interest yet" description="Each month’s interest shows here from the first day." />
            ) : (
              <>
                <ListTable caption="Interest by month" columns={months} data={[...computed.monthly_breakdown].reverse()} rowKey={(row) => row.month} showActions={false} />
                <ListFoot>
                  {fixed ? "Newest first. The same amount is charged each month, by the day, until all of it is repaid." : "Newest first. Interest is charged by the day on the principal still left."}
                </ListFoot>
              </>
            )
          ) : tab === "entries" ? (
            entries.length === 0 ? (
              <EmptyState title="No entries yet" description="Money taken, repaid and interest paid show here." />
            ) : (
              <ListTable caption="Entries" columns={entryColumns} data={entries} rowKey={(entry) => String(entry.id)} showActions={false} />
            )
          ) : (
            <ListTable caption="Rate changes" columns={rateColumns} data={newest} rowKey={(row) => String(row.id)} showActions={false} emptyMessage="No rate yet" />
          )}
        </LoadingOverlay>
      </ListCard>
      {funding.notes && <Note>{funding.notes}</Note>}
    </DeskPage>
  );
}

/** The page's shapes while it loads. */
export function FundingDetailDesktopSkeleton() {
  return (
    <DeskPage aria-busy="true">
      <PageHeader backHref="/admin/loans" backLabel="Loans" title={<Skeleton width="14rem" height="2rem" />} />
      <StatGrid $columns={3}>
        <StatCard icon={null} loading title="Interest due" value="" />
        <StatCard icon={null} loading title="Principal left" value="" />
        <StatCard icon={null} loading title="Total owed" value="" />
      </StatGrid>
      <ListCard>
        <ListBody>
          <Skeleton block width="100%" height="16rem" />
        </ListBody>
      </ListCard>
    </DeskPage>
  );
}
