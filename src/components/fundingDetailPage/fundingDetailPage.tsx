"use client";

import { css } from "styled-components";
import React, { useState } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { useChangeData } from "@/hooks/useChangeData";
import { useSavedToast } from "@/hooks/useSavedToast";
import { lazyModal } from "@/lib/lazyModal";
import { TruncatedText } from "@ui/components/truncatedText";
import { HandCoinsIcon, ReceiptIcon, CheckCircleIcon, PencilIcon, PlusIcon, UndoIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { Button } from "@ui/components/button";
import { Badge } from "@ui/components/badge";
import { Tabs, tabPanelProps } from "@ui/components/tabs";
import { StatCard } from "@ui/patterns/statCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Money } from "@ui/components/money";
import { DataTable } from "@ui/patterns/dataTable";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { Skeleton } from "@ui/components/skeleton";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { ErrorState } from "@ui/patterns/errorState";
import { FundingEntryModal } from "./fundingEntryModal";
import { RateChangeModal } from "./rateChangeModal";
import { entryIcon, entryTone, FundingDetailPhone, FundingDetailPhoneSkeleton } from "./fundingDetailPhone";
import { rateWords, undoEntryWords } from "./fundingDetailPhone.utils";
import { useIsMobile } from "@ui/hooks/useIsMobile";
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
import { Box2, Box3, Box4, Box5, Grid, Paragraph2, Row, Row2, Stack, Text2, Text3, Text4, Text5, Text6 } from "./fundingDetailPage.styled";

const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

const TABS = [
  { key: "interest", label: "Interest" },
  { key: "entries", label: "Entries" },
  { key: "rates", label: "Rate History" },
];

/**
 * The funding page's shapes while it loads: drawn by the page itself and by the
 * route's loading screen, so a tap on a funding shows them at once.
 */
export function FundingDetailSkeleton() {
  const isMobile = useIsMobile();
  if (isMobile) return <FundingDetailPhoneSkeleton />;
  return (
    <Box2 aria-busy="true">
      <Skeleton block width="14rem" height="2.25rem" />
      <Grid>
        <StatCard title="Principal Outstanding" loading value="" icon={<HandCoinsIcon size={18} />} />
        <StatCard title="Interest Accrued" loading value="" icon={<ReceiptIcon size={18} />} />
        <StatCard title="Interest Due" loading value="" icon={<ReceiptIcon size={18} />} />
        <StatCard title="Total Due" loading value="" icon={<CheckCircleIcon size={18} />} />
      </Grid>
      <RowsSkeleton />
    </Box2>
  );
}

export function FundingDetailPage({ fundingId }: { fundingId: number }) {
  const { userRole, loading: authLoading } = useAuth();
  const canManage = isAdminRole(userRole);
  const isMobile = useIsMobile();

  const fundingData = useLoadData<{
    funding: Funding;
    computed: FundingComputation;
    entries: FundingEntry[];
    rates: FundingRate[];
  }>(authLoading ? null : `/api/fundings/${fundingId}`, { fallbackError: "Failed to load funding" });
  const funding = fundingData.data?.funding ?? null;
  const computed = fundingData.data?.computed ?? null;
  const entries = fundingData.data?.entries ?? [];
  const rates = fundingData.data?.rates ?? [];
  const { loading: fetching, error, reload: fetchFunding } = fundingData;
  const [activeTab, setActiveTab] = useState("interest");

  const [entryModal, setEntryModal] = useState<{
    type: FundingEntryType;
    suggested: number | null;
  } | null>(null);
  const [showRateModal, setShowRateModal] = useState(false);

  const [reverseTarget, setReverseTarget] = useState<FundingEntry | null>(null);
  const reverse = useChangeData();
  const saved = useSavedToast();

  const handleReverse = async () => {
    if (!reverseTarget) return;
    const result = await reverse.send(`/api/fundings/${fundingId}/entries/${reverseTarget.id}/reverse`, {
      method: "POST",
      body: {},
      fallbackError: "Failed to reverse",
    });
    if (!result.ok) return;
    saved("Entry undone");
    setReverseTarget(null);
    fetchFunding();
  };

  if (authLoading || (fetching && !funding)) return <FundingDetailSkeleton />;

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
            <Text5><TruncatedText text={entry.description} maxWidth="16rem" /></Text5>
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
          <TruncatedText text={entry.reference ?? entry.payment_method ?? "—"} maxWidth="14rem" />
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
                  <Button size="sm" variant="outline" onClick={() => setReverseTarget(entry)} icon={<UndoIcon size={14} />}>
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
      cell: (rate) => (
        <Text3>
          <TruncatedText text={rate.note || "—"} maxWidth="16rem" />
        </Text3>
      ),
    },
  ];

  const overlays = (
    <>
      {entryModal && (
        <FundingEntryModal
          isOpen
          fundingId={fundingId}
          entryType={entryModal.type}
          direction={funding.direction}
          suggestedAmount={entryModal.suggested}
          partyName={(funding.direction === "LENT" ? funding.counterparty?.name : funding.lenders?.name) ?? "Private funding"}
          position={{
            interestDue: computed.interest_due,
            principalLeft: computed.principal_outstanding,
            rate: rateWords(currentRate, funding.interest_mode),
            fixed: funding.interest_mode === "FIXED",
          }}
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
          reverse.clearError();
        }}
        onConfirm={handleReverse}
        title="Reverse Entry"
        description={`This cancels ${formatCurrency(reverseTarget?.amount ?? 0)} recorded on ${formatDate(reverseTarget?.entry_date)}. Interest is recalculated as if it had never been entered.`}
        confirmText="Reverse"
        isLoading={reverse.loading}
        error={reverse.error}
        phone={
          reverseTarget && {
            ...undoEntryWords(reverseTarget, funding),
            icon: entryIcon(reverseTarget.entry_type, false),
            tone: entryTone(reverseTarget.entry_type),
          }
        }
      />
    </>
  );

  if (isMobile) {
    return (
      <>
        <FundingDetailPhone
          funding={funding}
          computed={computed}
          entries={entries}
          rates={rates}
          canManage={canManage}
          refreshing={refreshing}
          error={error}
          onEntry={(type, suggested) => setEntryModal({ type, suggested })}
          onChangeRate={() => setShowRateModal(true)}
          onReverse={setReverseTarget}
        />
        {overlays}
      </>
    );
  }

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
                icon={<ReceiptIcon size={16} />}
              >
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
                icon={<HandCoinsIcon size={16} />}
              >
                {funding.direction === "LENT" ? "Recover Principal" : "Repay Principal"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setEntryModal({ type: "PRINCIPAL_TAKEN", suggested: null })}
                icon={<PlusIcon size={16} />}
              >
                {funding.direction === "LENT" ? "Lend More" : "Borrow More"}
              </Button>
              <Button variant="outline" onClick={() => setShowRateModal(true)} icon={<PencilIcon size={16} />}>
                Change Rate
              </Button>
            </>
          ) : undefined
        }
      />

      <Grid>
        <StatCard
          loading={refreshing}
          title="Principal Outstanding"
          value={<Money value={computed.principal_outstanding} />}
          icon={<HandCoinsIcon size={18} />}
        />
        <StatCard
          loading={refreshing}
          title="Interest Accrued"
          value={<Money value={computed.interest_accrued} precise />}
          icon={<ReceiptIcon size={18} />}
        />
        <StatCard
          loading={refreshing}
          title={funding.direction === "LENT" ? "Interest Receivable" : "Interest Due"}
          value={<Money value={computed.interest_due} precise />}
          icon={<ReceiptIcon size={18} />}
          tone={computed.interest_due > 0 ? "critical" : "neutral"}
        />
        <StatCard
          loading={refreshing}
          title={getFundingTotalDueLabel(funding.direction)}
          value={<Money value={computed.total_due} />}
          icon={<CheckCircleIcon size={18} />}
        />
      </Grid>

      <Box3 className="ss-panel">
        <Box4>
          <Tabs
            idPrefix="funding-detail"
            divider={false}
            items={TABS.map((tab) =>
              tab.key === "entries" ? { ...tab, badge: entries.length } : tab.key === "rates" ? { ...tab, badge: rates.length } : tab,
            )}
            value={activeTab}
            onValueChange={setActiveTab}
          />
        </Box4>

        <Box5
          {...tabPanelProps(activeTab, "funding-detail")}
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

      {overlays}
    </Box2>
  );
}
