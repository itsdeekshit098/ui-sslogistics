"use client";

import { useChangeData } from "@/hooks/useChangeData";
import { loanKindLine } from "@/components/loansPage/loanPhoneRow.utils";
import type { Loan } from "@/components/loansPage/loansPage.types";
import { deleteWords } from "@/lib/confirmWords";
import { labelFromCode } from "@/lib/format";
import { lazyModal } from "@/lib/lazyModal";
import { useOptionalToast } from "@ui/components/toast";
import { LandmarkIcon } from "@ui/icons";
import { spacedPlate } from "@ui/utils/spacedPlate";

const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

/** Asks before a loan is deleted. The server refuses one that has a payment on it, and its words are shown. */
export function LoanDeleteModal({ loan, onClose, onDeleted }: { loan: Loan | null; onClose: () => void; onDeleted: () => void }) {
  const { toast } = useOptionalToast();
  const remove = useChangeData();
  const name = loan ? (loan.lenders?.name ?? labelFromCode(loan.loan_type)) : "";

  const confirm = async () => {
    if (!loan) return;
    const result = await remove.send(`/api/loans?id=${loan.id}`, { method: "DELETE", fallbackError: "Failed to delete" });
    if (!result.ok) return;
    toast({ title: "Loan deleted", tone: "success" });
    onClose();
    onDeleted();
  };

  return (
    <ConfirmModal
      isOpen={!!loan}
      onClose={() => {
        onClose();
        remove.clearError();
      }}
      onConfirm={confirm}
      title="Delete Loan"
      description="This removes the loan along with its entire schedule and payment history. This cannot be undone."
      confirmText="Delete"
      isLoading={remove.loading}
      error={remove.error}
      phone={
        loan && {
          ...deleteWords("loan", {
            name,
            lines: [loan.vehicles?.vehicle_number ? spacedPlate(loan.vehicles.vehicle_number) : loanKindLine(loan), loan.loan_number],
            text: "The loan and its EMI dates are removed. Only possible while no payment is recorded on it.",
          }),
          wideText: "The loan and its EMI dates are removed. This is only possible while no payment is recorded on it. If the loan ended, use Foreclose instead: it keeps the history.",
          keepText: "Keep loan",
          icon: <LandmarkIcon size={20} />,
          tone: "primary",
        }
      }
    />
  );
}
