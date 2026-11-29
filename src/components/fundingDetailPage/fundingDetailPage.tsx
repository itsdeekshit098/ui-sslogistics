"use client";

import { css } from "styled-components";
import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { HandCoinsIcon, ReceiptIcon, CheckCircleIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { Button } from "@ui/components/button";
import { Badge } from "@ui/components/badge";
import { Tabs } from "@ui/components/tabs";
import { StatCard } from "@ui/patterns/statCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Money } from "@ui/components/money";
import { DataTable } from "@ui/patterns/dataTable";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { ErrorState } from "@ui/patterns/errorState";
import { FundingEntryModal } from "./fundingEntryModal";
import { RateChangeModal } from "./rateChangeModal";
import {
  getFundingEntryTypeLabel,
  getFundingTotalDueLabel,
  type Funding,
  type FundingComputation,
  type FundingEntry,
  type FundingEntryType,
  type FundingRate,
  type MonthlyBreakdownRow,
} from "@/components/loansPage/loansPage.types";
import { formatCurrency, formatDate, formatMonth } from "@/lib/format";
import { Text } from "@ui/components/text";
import { Box2, Box3, Box4, Box5, Grid, Paragraph2, Row, Row2, Stack, Text2, Text3, Text4, Text5, Text6, StyledHandCoinsIcon, StyledPencilIcon, StyledPlusIcon, StyledReceiptIcon, StyledUndoIcon } from "./fundingDetailPage.styled";

const ConfirmModal = dynamic(
  () => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal),
  { ssr: false },
);

const TABS = [
  { key: "interest", label: "Interest" },
  { key: "entries", label: "Entries" },
  { key: "rates", label: "Rate History" },
];

export function FundingDetailPage({ fundingId }: { fundingId: number }) {
  const { userRole, loading: authLoading } = useAuth();
  const canManage = isAdminRole(userRole);

  const [funding, setFunding] = useState<Funding | null>(null);
  const [computed, setComputed] = useState<FundingComputation | null>(null);
  const [entries, setEntries] = useState<FundingEntry[]>([]);
  const [rates, setRates] = useState<FundingRate[]>([]);
  const [activeTab, setActiveTab] = useState("interest");
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [entryModal, setEntryModal] = useState<{
    type: FundingEntryType;
    suggested: number | null;
  } | null>(null);
  const [showRateModal, setShowRateModal] = useState(false);

  const [reverseTarget, setReverseTarget] = useState<FundingEntry | null>(null);
  const [reverseLoading, setReverseLoading] = useState(false);
  const [reverseError, setReverseError] = useState<string | null>(null);

  const fetchFunding = useCallback(async () => {
    try {
      setFetching(true);
      setError(null);

      const res = await fetch(`/api/fundings/${fundingId}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load funding");

      setFunding(json.data.funding);
      setComputed(json.data.computed);
      setEntries(json.data.entries ?? []);
      setRates(json.data.rates ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setFetching(false);
    }
  }, [fundingId]);

  useEffect(() => {
    if (!authLoading) void fetchFunding();
  }, [authLoading, fetchFunding]);

  const handleReverse = async () => {
    if (!reverseTarget) return;
    setReverseLoading(true);
    setReverseError(null);
    try {
      const res = await fetch(
        `/api/fundings/${fundingId}/entries/${reverseTarget.id}/reverse`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        },
      );
      if (!res.ok) {
        const json = await res.json();
        setReverseError(json.error || "Failed to reverse");
        return;
      }
      setReverseTarget(null);
      await fetchFunding();
    } catch {
      setReverseError("Network error");
    } finally {
      setReverseLoading(false);
    }
  };

  if (authLoading || (fetching && !funding)) {
    return <PageSkeleton variant="admin" />;
  }

  if (error && !funding) {
    return (
      <ErrorState title="Couldn't load funding" description={error} onRetry={fetchFunding} />
    );
  }

  if (!funding || !computed) return null;

  // Interest is recomputed server-side on every fetch, so a new entry changes
  // every number on this page — it says so while the refetch is in flight.
  const refreshing = fetching;
  const currentRate = rates.length > 0 ? rates[rates.length - 1] : null;
  const rateLabel = currentRate
    ? funding.interest_mode === "FIXED"
      ? `${formatCurrency(currentRate.fixed_interest_amount)} per month`
      : `${currentRate.roi}% ${currentRate.roi_basis === "ANNUAL" ? "per year" : "per month"}`
    : "—";

  const breakdownColumns: ColumnDef<MonthlyBreakdownRow>[] = [
    {
      key: "month",
      header: "Month",
      cell: (row) => <Text2>{formatMonth(row.month)}</Text2>,
    },
    {
      key: "days",
      header: "Days",
      align: "right",
      cell: (row) => <Text3>{row.days}</Text3>,
    },
    {
      key: "principal",
      header: "Principal",
      align: "right",
      cell: (row) => <Money value={row.average_principal} />,
    },
    {
      key: "rate",
      header: "Rate",
      align: "right",
      cell: (row) => (
        <Text3>
          {row.monthly_rate != null ? `${row.monthly_rate}%` : "fixed"}
        </Text3>
      ),
    },
    {
      key: "interest",
      header: "Interest",
      align: "right",
      cell: (row) => <Money value={row.interest_accrued} precise />,
    },
    {
      key: "paid",
      header: "Paid",
      align: "right",
      cell: (row) =>
        row.interest_paid > 0 ? (
          <Text3>
            <Money value={row.interest_paid} precise />
          </Text3>
        ) : (
          <Text3>—</Text3>
        ),
    },
    {
      key: "balance",
      header: "Balance",
      align: "right",
      cell: (row) => (
        <Text4>
          <Money value={row.interest_balance} precise />
        </Text4>
      ),
    },
  ];

  const entryColumns: ColumnDef<FundingEntry>[] = [
    { key: "date", header: "Date", cell: (entry) => formatDate(entry.entry_date) },
    {
      key: "type",
      header: "Type",
      mobile: "subtitle",
      cell: (entry) => (
        <Stack>
          <Row>
            <Text>{getFundingEntryTypeLabel(entry.entry_type, funding.direction)}</Text>
            {entry.is_reversal && <Badge variant="outline">Reversal</Badge>}
          </Row>
          {entry.description && (
            <Text5>
              {entry.description}
            </Text5>
          )}
        </Stack>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      mobile: "trailing",
      align: "right",
      cell: (entry) => (
        <Text2>
          <Money value={entry.amount} />
        </Text2>
      ),
    },
    {
      key: "reference",
      header: "Reference",
      cell: (entry) => (
        <Text6>
          {entry.reference ?? entry.payment_method ?? "—"}
        </Text6>
      ),
    },
    ...(canManage
      ? [
          {
            key: "action",
            header: "Action",
            align: "right" as const,
            cell: (entry: FundingEntry) =>
              !entry.is_reversed && !entry.is_reversal ? (
                <Row2>
                  <Button size="sm" variant="outline" onClick={() => setReverseTarget(entry)}>
                    <StyledUndoIcon size={14} />
                    Reverse
                  </Button>
                </Row2>
              ) : null,
          },
        ]
      : []),
  ];

  const rateColumns: ColumnDef<FundingRate>[] = [
    {
      key: "effective_from",
      header: "Effective From",
      cell: (rate, index) => (
        <Row>
          {formatDate(rate.effective_from)}
          {index === rates.length - 1 && <Badge variant="secondary">Current</Badge>}
        </Row>
      ),
    },
    {
      key: "rate",
      header: "Rate",
      mobile: "trailing",
      cell: (rate) =>
        funding.interest_mode === "FIXED"
          ? `${formatCurrency(rate.fixed_interest_amount)}/mo`
          : `${rate.roi}% ${rate.roi_basis === "ANNUAL" ? "p.a." : "p.m."}`,
    },
    {
      key: "note",
      header: "Note",
      cell: (rate) => <Text3>{rate.note ?? "—"}</Text3>,
    },
  ];

  return (
    <Box2>
      <PageHeader
        backHref="/admin/loans"
        backLabel="Back to loans"
        title={
          funding.direction === "LENT"
            ? (funding.counterparty?.name ?? "Money Lent")
            : (funding.lenders?.name ?? "Private Funding")
        }
        badge={
          <Badge variant={funding.status === "OPEN" ? "secondary" : "outline"}>
            {funding.status === "OPEN" ? "Open" : "Settled"}
          </Badge>
        }
        description={[
          rateLabel,
          `since ${formatDate(funding.start_date)}`,
          funding.borrower ? `in the name of ${funding.borrower.name}` : null,
          funding.interest_due_day
            ? `interest expected on the ${funding.interest_due_day}`
            : null,
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={
          canManage && funding.status === "OPEN" ? (
            <>
              <Button
                onClick={() =>
                  setEntryModal({
                    type: "INTEREST_PAID",
                    suggested: computed.interest_due,
                  })
                }
              >
                <StyledReceiptIcon size={16} />
                {funding.direction === "LENT" ? "Receive Interest" : "Pay Interest"}
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  setEntryModal({
                    type: "PRINCIPAL_REPAID",
                    suggested: computed.principal_outstanding,
                  })
                }
              >
                <StyledHandCoinsIcon size={16} />
                {funding.direction === "LENT" ? "Recover Principal" : "Repay Principal"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setEntryModal({ type: "PRINCIPAL_TAKEN", suggested: null })}
              >
                <StyledPlusIcon size={16} />
                {funding.direction === "LENT" ? "Lend More" : "Borrow More"}
              </Button>
              <Button variant="outline" onClick={() => setShowRateModal(true)}>
                <StyledPencilIcon size={16} />
                Change Rate
              </Button>
            </>
          ) : undefined
        }
      />

      <Grid
        $refreshing={Boolean(refreshing)}
      >
        <StatCard
          title="Principal Outstanding"
          value={<Money value={computed.principal_outstanding} />}
          icon={<HandCoinsIcon size={18} />}
        />
        <StatCard
          title="Interest Accrued"
          value={<Money value={computed.interest_accrued} precise />}
          icon={<ReceiptIcon size={18} />}
        />
        <StatCard
          title={funding.direction === "LENT" ? "Interest Receivable" : "Interest Due"}
          value={<Money value={computed.interest_due} precise />}
          icon={<ReceiptIcon size={18} />}
          tone={computed.interest_due > 0 ? "critical" : "neutral"}
        />
        <StatCard
          title={getFundingTotalDueLabel(funding.direction)}
          value={<Money value={computed.total_due} />}
          icon={<CheckCircleIcon size={18} />}
        />
      </Grid>

      <Box3 className="ss-panel">
        <Box4>
          <Tabs
            idPrefix="funding-detail"
            items={TABS}
            value={activeTab}
            onValueChange={setActiveTab}
          />
        </Box4>

        <Box5
          role="tabpanel"
          id={`funding-detail-panel-${activeTab}`}
          aria-labelledby={`funding-detail-tab-${activeTab}`}
        >
          <LoadingOverlay busy={refreshing}>
            {activeTab === "interest" ? (
              <>
                <Paragraph2>
                  Interest is simple and never compounds — each month is charged on
                  the principal actually outstanding across its days, at whatever
                  rate was in force, pro-rated for part months.
                </Paragraph2>
                <DataTable
                  columns={breakdownColumns}
                  data={computed.monthly_breakdown}
                  rowKey={(row) => row.month}
                  showActions={false}
                  emptyMessage="Nothing has accrued yet."
                />
              </>
            ) : activeTab === "entries" ? (
              <DataTable
                columns={entryColumns}
                data={entries}
                rowKey={(entry) => entry.id}
                showActions={false}
                emptyMessage="No entries yet."
                mobileLayout="timeline"
                rowCss={(entry) =>
                    entry.is_reversed
                      ? css`
                          text-decoration-line: line-through;
                          opacity: 50%;
                        `
                      : undefined
                  }
              />
            ) : (
              <DataTable
                columns={rateColumns}
                data={rates}
                rowKey={(rate) => rate.id}
                showActions={false}
                emptyMessage="No rate history yet."
                mobileLayout="timeline"
              />
            )}
          </LoadingOverlay>
        </Box5>
      </Box3>

      {entryModal && (
        <FundingEntryModal
          isOpen
          fundingId={fundingId}
          entryType={entryModal.type}
          direction={funding.direction}
          suggestedAmount={entryModal.suggested}
          onClose={() => setEntryModal(null)}
          onSuccess={() => void fetchFunding()}
        />
      )}

      <RateChangeModal
        isOpen={showRateModal}
        fundingId={fundingId}
        interestMode={funding.interest_mode}
        onClose={() => setShowRateModal(false)}
        onSuccess={() => void fetchFunding()}
      />

      <ConfirmModal
        isOpen={!!reverseTarget}
        onClose={() => {
          setReverseTarget(null);
          setReverseError(null);
        }}
        onConfirm={handleReverse}
        title="Reverse Entry"
        description={`This cancels ${formatCurrency(reverseTarget?.amount ?? 0)} recorded on ${formatDate(reverseTarget?.entry_date)}. Interest is recalculated as if it had never been entered.`}
        confirmText="Reverse"
        isLoading={reverseLoading}
        error={reverseError}
      />
    </Box2>
  );
}
