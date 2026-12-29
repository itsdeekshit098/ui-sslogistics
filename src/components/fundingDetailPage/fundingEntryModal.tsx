"use client";

import { useSavedToast } from "@/hooks/useSavedToast";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { SaveIcon } from "@ui/icons";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import { Input } from "@ui/components/input";
import { FormField } from "@ui/components/formField";
import { DatePicker } from "@ui/components/datePicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { Textarea } from "@ui/components/textarea";
import { LookupSelect } from "@/components/lookupSelect";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import type { FundingDirection, FundingEntryType } from "@/components/loansPage/loansPage.types";
import { formatCurrencyPrecise } from "@/lib/format";
import { todayInIndia } from "@/lib/dateOnly";
import { entryFormWords, type FundingPosition } from "./fundingEntryPhone.utils";
import { Pair, Stack, StyledAlert, StyledModalContent } from "./fundingEntryModal.styled";

/** Shown under the amount itself; anything the server refuses is shown at the foot. */
const AMOUNT_NEEDED = "Enter an amount greater than zero";

export interface FundingEntryModalProps {
  isOpen: boolean;
  fundingId: number;
  entryType: FundingEntryType;
  /** Which side of the arrangement this is — flips the copy between borrower
   * voice and lender voice. Defaults to BORROWED. */
  direction?: FundingDirection;
  /** Prefills the amount — interest due, or principal outstanding. */
  suggestedAmount?: number | null;
  /** Whose arrangement it is, under the title on a phone. */
  partyName: string;
  /** Where it stands now, for the line of help on a phone. */
  position: FundingPosition;
  onClose: () => void;
  onSuccess: () => void;
}

const COPY: Record<
  FundingDirection,
  Record<FundingEntryType, { title: string; description: string }>
> = {
  BORROWED: {
    PRINCIPAL_TAKEN: {
      title: "Borrow More",
      description:
        "Additional money taken from this funder. It joins the same arrangement and starts accruing interest from its own date.",
    },
    PRINCIPAL_REPAID: {
      title: "Repay Principal",
      description:
        "Principal returned to the funder. Interest from this date onward accrues on the reduced amount.",
    },
    INTEREST_PAID: {
      title: "Pay Interest",
      description:
        "Interest handed over. This never touches the principal — the monthly accrual stays the same.",
    },
    ADJUSTMENT: {
      title: "Adjustment",
      description: "An agreed write-off or correction against the principal.",
    },
  },
  LENT: {
    PRINCIPAL_TAKEN: {
      title: "Lend More",
      description:
        "Additional money given to this borrower. It joins the same arrangement and starts accruing interest from its own date.",
    },
    PRINCIPAL_REPAID: {
      title: "Recover Principal",
      description:
        "Principal returned by the borrower. Interest from this date onward accrues on the reduced amount.",
    },
    INTEREST_PAID: {
      title: "Receive Interest",
      description:
        "Interest received. This never touches the principal — the monthly accrual stays the same.",
    },
    ADJUSTMENT: {
      title: "Adjustment",
      description: "An agreed write-off or correction against the principal.",
    },
  },
};

const FundingEntryForm: React.FC<Omit<FundingEntryModalProps, "isOpen">> = ({
  fundingId,
  entryType,
  direction = "BORROWED",
  suggestedAmount,
  partyName,
  position,
  onClose,
  onSuccess,
}) => {
  const saved = useSavedToast();
  const isMobile = useIsMobile();
  const [amount, setAmount] = useState<number | null>(
    suggestedAmount && suggestedAmount > 0 ? Number(suggestedAmount.toFixed(2)) : null,
  );
  // The business day in India: the UTC date is still "yesterday" until 05:30.
  const today = todayInIndia();
  const [entryDate, setEntryDate] = useState<string | null>(today);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [reference, setReference] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const copy = COPY[direction][entryType];
  const words = entryFormWords(entryType, direction, position);

  const handleSubmit = async () => {
    if (amount == null || amount <= 0) {
      setError(AMOUNT_NEEDED);
      return;
    }

    setLoading(true);
    setError(null);

    const result = await callApi(`/api/fundings/${fundingId}/entries`, {
      method: "POST",
      body: {
        entry_type: entryType,
        amount,
        entry_date: entryDate ?? today,
        payment_method: paymentMethod || null,
        reference: reference.trim() || null,
        description: description.trim() || null,
      },
      fallbackError: "Failed to record entry",
    });
    if (result.ok) {
      saved(words.saved, "Entry recorded");
      onSuccess();
      onClose();
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const dateField = (
    <FormField
      label="Date"
      hint={isMobile ? undefined : "Backdating is fine — interest is recalculated from scratch, so the figures land where they should."}
    >
      {(control) => (
        <DatePicker
          {...control}
          today={today}
          disabled={loading}
          value={entryDate}
          onValueChange={setEntryDate}
        />
      )}
    </FormField>
  );
  const methodField = (
    <FormField label={isMobile ? "How" : "Payment Method"} htmlFor="entry-method">
      <LookupSelect
        id="entry-method"
        category="payment_method"
        addLabel="payment method"
        placeholder={isMobile ? "Choose" : "Select method"}
        value={paymentMethod}
        onValueChange={setPaymentMethod}
        disabled={loading}
      />
    </FormField>
  );
  const referenceField = (
    <FormField label="Reference">
      {(control) => (
        <Input
          {...control}
          disabled={loading}
          placeholder={isMobile ? "Optional" : "UTR / cheque no."}
          maxLength={100}
          value={reference}
          onChange={(e) => setReference(e.target.value)}
        />
      )}
    </FormField>
  );

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isMobile ? words.title : copy.title}</ModalTitle>
        <ModalDescription>{isMobile ? partyName : copy.description}</ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack>
          <FormField
            label={isMobile ? words.amountLabel : "Amount (₹)"}
            required
            error={error === AMOUNT_NEEDED ? error : undefined}
            hint={
              isMobile
                ? words.help
                : suggestedAmount != null && suggestedAmount > 0
                ? `Suggested: ${formatCurrencyPrecise(suggestedAmount)}`
                : undefined
            }
          >
            {(control) => (
              <MoneyInput
                {...control}
                autoFocus
                min={0}
                disabled={loading}
                value={amount}
                onValueChange={(v) => {
                  setAmount(v);
                  setError(null);
                }}
              />
            )}
          </FormField>

          {isMobile ? (
            <>
              <Pair>
                {dateField}
                {referenceField}
              </Pair>
              {methodField}
            </>
          ) : (
            <>
              {dateField}
              {methodField}
              {referenceField}
            </>
          )}

          <FormField label={isMobile ? "Note" : "Description"}>
            {(control) => (
              <Textarea
                {...control}
                rows={2}
                maxLength={300}
                disabled={loading}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            )}
          </FormField>
        </Stack>

        {error && error !== AMOUNT_NEEDED && (
          <StyledAlert tone="danger" scrollIntoView>
            {error}
          </StyledAlert>
        )}
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: isMobile ? words.save : loading ? "Saving..." : "Record", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />
    </>
  );
};

export const FundingEntryModal: React.FC<FundingEntryModalProps> = ({
  isOpen,
  ...rest
}) => (
  <Modal open={isOpen} onOpenChange={(open) => !open && rest.onClose()}>
    <StyledModalContent>
      {isOpen && <FundingEntryForm {...rest} />}
    </StyledModalContent>
  </Modal>
);

export default FundingEntryModal;
