"use client";

import React, { useState } from "react";
import { Button } from "@ui/components/button";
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
import { Stack, StyledAlert, StyledSpinner, StyledModalContent, StyledSaveIcon } from "./fundingEntryModal.styled";

export interface FundingEntryModalProps {
  isOpen: boolean;
  fundingId: number;
  entryType: FundingEntryType;
  /** Which side of the arrangement this is — flips the copy between borrower
   * voice and lender voice. Defaults to BORROWED. */
  direction?: FundingDirection;
  /** Prefills the amount — interest due, or principal outstanding. */
  suggestedAmount?: number | null;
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
  onClose,
  onSuccess,
}) => {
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

  const handleSubmit = async () => {
    if (amount == null || amount <= 0) {
      setError("Enter an amount greater than zero");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/fundings/${fundingId}/entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entry_type: entryType,
          amount,
          entry_date: entryDate ?? today,
          payment_method: paymentMethod || null,
          reference: reference.trim() || null,
          description: description.trim() || null,
        }),
      });
      const json = await res.json();

      if (res.ok) {
        onSuccess();
        onClose();
      } else {
        setError(json.error || "Failed to record entry");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ModalHeader>
        <ModalTitle>{copy.title}</ModalTitle>
        <ModalDescription>{copy.description}</ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack>
          <FormField
            label="Amount (₹)"
            required
            hint={
              suggestedAmount != null && suggestedAmount > 0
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

          <FormField
            label="Date"
            hint="Backdating is fine — interest is recalculated from scratch, so the figures land where they should."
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

          <FormField label="Payment Method" htmlFor="entry-method">
            <LookupSelect
              id="entry-method"
              category="payment_method"
              addLabel="payment method"
              placeholder="Select method"
              value={paymentMethod}
              onValueChange={setPaymentMethod}
              disabled={loading}
            />
          </FormField>

          <FormField label="Reference">
            {(control) => (
              <Input
                {...control}
                disabled={loading}
                placeholder="UTR / cheque no."
                maxLength={100}
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            )}
          </FormField>

          <FormField label="Description">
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

        {error && (
          <StyledAlert tone="danger" scrollIntoView>
            {error}
          </StyledAlert>
        )}
      </ModalBody>

      <ModalFooter>
        <Button variant="outline" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={loading}>
          {loading ? (
            <StyledSpinner size="sm" />
          ) : (
            <StyledSaveIcon size={16} />
          )}
          {loading ? "Saving..." : "Record"}
        </Button>
      </ModalFooter>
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
