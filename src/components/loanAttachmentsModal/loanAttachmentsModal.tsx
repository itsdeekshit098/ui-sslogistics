"use client";

import { Modal, ModalDescription, ModalTitle } from "@ui/components/modal";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { AttachmentsPanel } from "@/components/attachmentsPanel";
import type { LoanAttachmentsModalProps } from "./loanAttachmentsModal.types";
import { StyledModalBody, StyledModalHeader, StyledModalContent } from "./loanAttachmentsModal.styled";

/** Documents for one loan — agreement PDFs, collateral photos, statements —
 * a many-files pile like client payment proofs, not a fixed set of slots. */
export function LoanAttachmentsModal({
  isOpen,
  onClose,
  loanId,
  loanLabel,
  canManage,
}: LoanAttachmentsModalProps) {
  const isMobile = useIsMobile();
  if (!isMobile) {
    return (
      <Modal open={isOpen} onOpenChange={(open) => !open && onClose()} width={520} title="Loan papers" description={loanLabel} primaryAction={{ label: "Done", onClick: onClose }}>
        {isOpen && (
          <AttachmentsPanel
            ownerType="loan"
            ownerId={loanId}
            canManage={canManage}
            accept="image/*,application/pdf,text/plain"
            layout="list"
            adding={{ first: "Add the first paper", another: "Add another paper", text: "Sanction letter, statement or NOC." }}
          />
        )}
      </Modal>
    );
  }
  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <StyledModalContent>
        <StyledModalHeader>
          <ModalTitle>Loan documents</ModalTitle>
          <ModalDescription>{loanLabel}</ModalDescription>
        </StyledModalHeader>
        <StyledModalBody>
          {isOpen && (
            <AttachmentsPanel
              ownerType="loan"
              ownerId={loanId}
              canManage={canManage}
              accept="image/*,application/pdf,text/plain"
              layout="list"
            />
          )}
        </StyledModalBody>
      </StyledModalContent>
    </Modal>
  );
}

export default LoanAttachmentsModal;
