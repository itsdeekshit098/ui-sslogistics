"use client";

import React, { useState } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { useChangeData } from "@/hooks/useChangeData";
import { useSavedToast } from "@/hooks/useSavedToast";
import { lazyModal } from "@/lib/lazyModal";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { ErrorState } from "@ui/patterns/errorState";
import { FundingDetailDesktop, FundingDetailDesktopSkeleton } from "./fundingDetailDesktop";
import { FundingEntryModal } from "./fundingEntryModal";
import { RateChangeModal } from "./rateChangeModal";
import { entryIcon, entryTone, FundingDetailPhone, FundingDetailPhoneSkeleton } from "./fundingDetailPhone";
import { rateWords, undoEntryWords } from "./fundingDetailPhone.utils";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { type Funding, type FundingComputation, type FundingEntry, type FundingEntryType, type FundingRate } from "@/components/loansPage/loansPage.types";
import { formatCurrency, formatDate } from "@/lib/format";

const FundingEntryForm = lazyModal(() => import("./fundingForms").then((m) => m.FundingEntryForm));
const FundingRateForm = lazyModal(() => import("./fundingForms").then((m) => m.FundingRateForm));
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

/**
 * The funding page's shapes while it loads: drawn by the page itself and by the
 * route's loading screen, so a tap on a funding shows them at once.
 */
export function FundingDetailSkeleton() {
  const isMobile = useIsMobile();
  if (isMobile) return <FundingDetailPhoneSkeleton />;
  return <FundingDetailDesktopSkeleton />;
}

export function FundingDetailPage({ fundingId }: { fundingId: number }) {
  const router = useRouter();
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
    saved("Entry undone", "Entry reversed");
    setReverseTarget(null);
    fetchFunding();
  };

  if (authLoading || (fetching && !funding)) return <FundingDetailSkeleton />;

  if (error && !funding) {
    return (
      <ErrorState title="Couldn't load funding" description={error} onRetry={fetchFunding} onBack={() => router.push("/admin/loans?tab=fundings")} backLabel="Private loans" />
    );
  }

  if (!funding || !computed) return null;

  // Interest is recomputed server-side on every fetch, so a new entry changes
  // every number on this page — it says so while the refetch is in flight.
  const refreshing = fetching;
  const currentRate = rates.length > 0 ? rates[rates.length - 1] : null;
  const undoModal = (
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
  );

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

      {undoModal}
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

  // The figures the forms work from are the server's own, from this page's answer.
  const withFigures: Funding = { ...funding, computed, current_rate: currentRate };
  return (
    <>
      <FundingDetailDesktop
        funding={funding}
        computed={computed}
        entries={entries}
        rates={rates}
        canManage={canManage}
        refreshing={refreshing}
        error={error}
        onEntry={(type) => setEntryModal({ type, suggested: null })}
        onChangeRate={() => setShowRateModal(true)}
        onUndo={setReverseTarget}
      />
      {entryModal && <FundingEntryForm funding={withFigures} type={entryModal.type} onClose={() => setEntryModal(null)} onSaved={() => void fetchFunding()} />}
      {showRateModal && <FundingRateForm funding={withFigures} onClose={() => setShowRateModal(false)} onSaved={() => void fetchFunding()} />}
      {undoModal}
    </>
  );
}
