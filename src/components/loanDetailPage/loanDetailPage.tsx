"use client";

import { labelFromCode } from "@/lib/format";
import React, { useState } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { useChangeData } from "@/hooks/useChangeData";
import { useLinkParam } from "@/hooks/useOpenFromLink";
import { useSavedToast } from "@/hooks/useSavedToast";
import { lazyModal } from "@/lib/lazyModal";
import { plateText } from "@ui/utils/spacedPlate";
import { ReceiptIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { ErrorState } from "@ui/patterns/errorState";
import { useRouter, useSearchParams } from "next/navigation";
import { LoanDeleteModal } from "@/components/loanDeleteModal";
import { LoanDetailDesktop, LoanDetailDesktopSkeleton } from "./loanDetailDesktop";
import { bouncedWords } from "./loanDetailDesktop.utils";
import { LoanPaymentModal } from "./loanPaymentModal";
import { LoanDetailPhone, LoanDetailPhoneSkeleton } from "./loanDetailPhone";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { type Loan, type LoanBalance, type LoanInstallment, type LoanPayment, type PaymentType } from "@/components/loansPage/loansPage.types";
import { isOpen, undoPaymentWords } from "./loanDetailPhone.utils";
import { todayInIndia } from "@/lib/dateOnly";
import { closingPayment } from "@/components/loansPage/loansPage.utils";
import { formatCurrency, formatDate } from "@/lib/format";

const LoanModal = lazyModal(() => import("@/components/loanModal").then((m) => m.LoanModal));
const LoanPayForm = lazyModal(() => import("./loanPayForm").then((m) => m.LoanPayForm));
const LoanAttachmentsModal = lazyModal(() => import("@/components/loanAttachmentsModal").then((m) => m.LoanAttachmentsModal));
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

/**
 * The loan page's shapes while it loads: drawn by the page itself and by the
 * route's loading screen, so a tap on a loan shows them at once.
 */
export function LoanDetailSkeleton() {
  const isMobile = useIsMobile();
  if (isMobile) return <LoanDetailPhoneSkeleton />;
  return <LoanDetailDesktopSkeleton />;
}

export function LoanDetailPage({ loanId }: { loanId: number }) {
  const { userRole, loading: authLoading } = useAuth();
  const canManage = isAdminRole(userRole);
  const isMobile = useIsMobile();

  const loanData = useLoadData<{
    loan: Loan;
    balance: LoanBalance;
    installments: LoanInstallment[];
    payments: LoanPayment[];
  }>(authLoading ? null : `/api/loans/${loanId}`, { fallbackError: "Failed to load loan" });
  const loan = loanData.data?.loan ?? null;
  const balance = loanData.data?.balance ?? null;
  const installments = loanData.data?.installments ?? [];
  const payments = loanData.data?.payments ?? [];
  const { loading: fetching, error, reload: fetchLoan } = loanData;
  // Marking an installment waived or bounced; its error shows above the schedule.
  const statusChange = useChangeData();
  // Desktop: the payments list is its own address, so Back returns to the loan.
  const showPayments = useSearchParams()?.get("view") === "payments";
  const router = useRouter();
  const today = todayInIndia();
  const [bounced, setBounced] = useState<LoanInstallment | null>(null);
  const [open, setOpen] = useState<"papers" | "edit" | "delete" | null>(null);

  const [paymentModal, setPaymentModal] = useState<{
    type: PaymentType;
    installment: LoanInstallment | null;
  } | null>(null);

  // An alert's "Mark paid" opens the payment form for that EMI. It only opens
  // it: nothing is recorded until the form is saved.
  useLinkParam(
    "pay",
    (value) => {
      const installment = installments.find((i) => String(i.id) === value);
      if (canManage && loan?.status === "ACTIVE" && installment && isOpen(installment)) setPaymentModal({ type: "EMI", installment });
    },
    !!loan,
  );

  const [reverseTarget, setReverseTarget] = useState<LoanPayment | null>(null);
  const reverse = useChangeData();
  const saved = useSavedToast();

  const [statusBusyId, setStatusBusyId] = useState<number | null>(null);

  /** Flags an installment bounced or waived; passing null clears the flag. */
  const setManualStatus = async (
    installment: LoanInstallment,
    status: "WAIVED" | "BOUNCED" | null,
  ) => {
    setStatusBusyId(installment.id);
    const result = await statusChange.send(`/api/loans/${loanId}/payments`, {
      method: "PUT",
      body: { installment_id: installment.id, manual_status: status },
      fallbackError: "Failed to update installment",
    });
    if (result.ok) {
      setBounced(null);
      const words = status === "WAIVED" ? "EMI waived" : status === "BOUNCED" ? "Marked bounced" : "Mark removed";
      saved(words, words);
      fetchLoan();
    }
    setStatusBusyId(null);
  };

  const handleReverse = async () => {
    if (!reverseTarget) return;
    const result = await reverse.send(`/api/loans/${loanId}/payments/${reverseTarget.id}/reverse`, { method: "POST", body: {}, fallbackError: "Failed to reverse" });
    if (!result.ok) return;
    const what = reverseTarget.payment_type === "CHARGE" ? "Charge" : "Payment";
    saved(undoReopens ? "Loan is open again" : `${what} undone`, undoReopens ? "Loan is open again" : `${what} reversed`);
    setReverseTarget(null);
    fetchLoan();
  };

  if (authLoading || (fetching && !loan)) return <LoanDetailSkeleton />;

  if (error && !loan) {
    return <ErrorState title="Couldn't load loan" description={error} onRetry={fetchLoan} onBack={() => router.push("/admin/loans")} backLabel="All loans" />;
  }

  if (!loan || !balance) return null;

  // Recording a payment refetches the whole loan; the page stays up, so the
  // figures and the schedule say they are being refreshed rather than sitting
  // silently on the pre-payment numbers.
  const refreshing = fetching;
  // A foreclosed loan is settled: its unpaid EMIs have stopped, so nothing on
  // the page reads as late or offers to be paid.
  const foreclosed = loan.status === "FORECLOSED";
  const finalPayment = closingPayment(payments);
  /** Undoing the payment that closed the loan opens it again. */
  const undoReopens = foreclosed && !!reverseTarget && reverseTarget.id === finalPayment?.id;

  const undoModal = (
    <ConfirmModal
      isOpen={!!reverseTarget}
      onClose={() => {
        setReverseTarget(null);
        reverse.clearError();
      }}
      onConfirm={handleReverse}
      title="Reverse Payment"
      description={`This cancels ${formatCurrency(reverseTarget?.amount ?? 0)} recorded on ${formatDate(reverseTarget?.paid_on)}. Both the original and the reversal stay visible in the log.${
        undoReopens
          ? " The loan becomes active again and its unpaid EMIs come back."
          : ""
      }`}
      confirmText="Reverse"
      isLoading={reverse.loading}
      error={reverse.error}
      phone={
        reverseTarget && {
          ...undoPaymentWords(reverseTarget, {
            loan,
            installment: installments.find((i) => i.id === reverseTarget.installment_id) ?? null,
            reopens: undoReopens,
            today,
          }),
          icon: <ReceiptIcon size={20} />,
          tone: "success",
        }
      }
    />
  );

  const overlays = (
    <>
      {paymentModal && (
        <LoanPaymentModal
          isOpen
          loanId={loanId}
          paymentType={paymentModal.type}
          installment={paymentModal.installment}
          balance={balance}
          onClose={() => setPaymentModal(null)}
          onSuccess={() => void fetchLoan()}
        />
      )}

      {undoModal}
    </>
  );

  if (isMobile) {
    return (
      <>
        <LoanDetailPhone
          loan={loan}
          balance={balance}
          installments={installments}
          payments={payments}
          canManage={canManage}
          refreshing={refreshing}
          error={error ?? statusChange.error}
          busyInstallmentId={statusBusyId}
          onPay={(type, installment) => setPaymentModal({ type, installment })}
          onSetStatus={(installment, status) => void setManualStatus(installment, status)}
          onReverse={setReverseTarget}
        />
        {overlays}
      </>
    );
  }

  const lender = loan.lenders?.name ?? labelFromCode(loan.loan_type);
  return (
    <>
      <LoanDetailDesktop
        loan={loan}
        balance={balance}
        installments={installments}
        payments={payments}
        today={today}
        canManage={canManage}
        refreshing={refreshing}
        error={error ?? (bounced ? null : statusChange.error)}
        showPayments={showPayments}
        busyInstallmentId={statusBusyId}
        onPay={(type, installment) => setPaymentModal({ type, installment })}
        onBounced={(installment) => {
          statusChange.clearError();
          setBounced(installment);
        }}
        onClearMark={(installment) => void setManualStatus(installment, null)}
        onUndo={setReverseTarget}
        onPapers={() => setOpen("papers")}
        onEdit={() => setOpen("edit")}
        onDelete={() => setOpen("delete")}
      />
      {paymentModal && (
        <LoanPayForm
          loan={{ id: loanId, name: lender, detail: loan.vehicles ? plateText(loan.vehicles.vehicle_number) : loan.loan_number }}
          type={paymentModal.type}
          installment={paymentModal.installment}
          firstUnpaid={installments.find(isOpen)?.installment_no ?? null}
          balance={balance}
          overridden={loan.outstanding_override != null}
          onClose={() => setPaymentModal(null)}
          onSaved={() => void fetchLoan()}
        />
      )}
      <ConfirmModal
        isOpen={!!bounced}
        onClose={() => {
          setBounced(null);
          statusChange.clearError();
        }}
        onConfirm={() => bounced && void setManualStatus(bounced, "BOUNCED")}
        title="Mark this EMI as bounced?"
        description=""
        isLoading={statusBusyId !== null}
        error={statusChange.error}
        phone={bounced && { ...bouncedWords(bounced, lender), icon: <ReceiptIcon size={20} />, tone: "danger" }}
      />
      <LoanModal isOpen={open === "edit"} loanToEdit={loan} onClose={() => setOpen(null)} onSuccess={() => void fetchLoan()} />
      <LoanDeleteModal loan={open === "delete" ? loan : null} onClose={() => setOpen(null)} onDeleted={() => router.push("/admin/loans")} />
      {open === "papers" && (
        <LoanAttachmentsModal isOpen onClose={() => setOpen(null)} loanId={loanId} loanLabel={[lender, loan.vehicles ? plateText(loan.vehicles.vehicle_number) : loan.loan_number].filter(Boolean).join(" · ")} canManage={canManage} />
      )}
      {undoModal}
    </>
  );
}
