"use client";

import { useOptionalToast } from "@ui/components/toast";
import { SaveIcon } from "@ui/icons";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import { Input } from "@ui/components/input";
import { FormField } from "@ui/components/formField";
import { DatePicker } from "@ui/components/datePicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { Textarea } from "@ui/components/textarea";
import { LookupSelect } from "@/components/lookupSelect";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import type {
  LoanBalance,
  LoanInstallment,
  PaymentType,
} from "@/components/loansPage/loansPage.types";
import { foreclosureNotice } from "@/components/loansPage/loansPage.utils";
import { formatCurrency, formatDate } from "@/lib/format";
import { todayInIndia } from "@/lib/dateOnly";
import { Text } from "@ui/components/text";
import { Box2, NoticeAlert, Row, Stack, StyledAlert, Text2, Text3, StyledModalContent } from "./loanPaymentModal.styled";

/** Shown under the amount itself; anything the server refuses is shown at the foot. */
const AMOUNT_NEEDED = "Enter an amount greater than zero";

export interface LoanPaymentModalProps {
  isOpen: boolean;
  loanId: number;
  paymentType: PaymentType;
  /** Set when settling a specific scheduled EMI. */
  installment?: LoanInstallment | null;
  /** The loan's figures from the server, which a foreclosure prefills and explains itself with. */
  balance: LoanBalance;
  onClose: () => void;
  onSuccess: () => void;
}

const TITLES: Record<PaymentType, { title: string; description: string }> = {
  EMI: {
    title: "Mark EMI Paid",
    description: "Record that this scheduled installment has been paid.",
  },
  PREPAYMENT: {
    title: "Record Prepayment",
    description:
      "Money paid over and above the schedule. It reduces the outstanding without changing the installment dates.",
  },
  FORECLOSURE: {
    title: "Foreclose Loan",
    description: "The final amount paid to end the loan early. Change it to match the lender’s figure.",
  },
  CHARGE: {
    title: "Record Charge",
    description:
      "A bounce fee or penalty. Reported separately and never reduces the outstanding.",
  },
  ADJUSTMENT: {
    title: "Record Adjustment",
    description: "An agreed correction to what is owed.",
  },
};

const LoanPaymentForm: React.FC<Omit<LoanPaymentModalProps, "isOpen">> = ({
  loanId,
  paymentType,
  installment,
  balance,
  onClose,
  onSuccess,
}) => {
  const { toast } = useOptionalToast();
  const isForeclosure = paymentType === "FORECLOSURE";
  // Prefilled with exactly what's still due, which is the answer in almost
  // every case — the field stays editable for a part payment, or for a lender
  // whose final figure differs from the outstanding.
  const [amount, setAmount] = useState<number | null>(
    installment ? installment.amount_remaining : isForeclosure ? balance.outstanding || null : null,
  );
  // The business day in India: the UTC date is still "yesterday" until 05:30.
  const today = todayInIndia();
  const [paidOn, setPaidOn] = useState<string | null>(today);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const copy = TITLES[paymentType];
  const isMobile = useIsMobile();
  // A phone names the action in plain words and puts the amount on the button.
  const phoneTitle = paymentType === "EMI" ? "Record EMI payment" : copy.title.replace(/ (\w)/, (m) => m.toLowerCase());
  const phoneLabel = amount != null && amount > 0 ? `Record ${formatCurrency(amount)}` : "Record";
  const saveLabel = isForeclosure ? "Pay and close loan" : isMobile ? phoneLabel : "Record";

  const handleSubmit = async () => {
    if (amount == null || amount <= 0) {
      setError(AMOUNT_NEEDED);
      return;
    }

    setLoading(true);
    setError(null);

    const result = await callApi(`/api/loans/${loanId}/payments`, {
      method: "POST",
      body: {
        payment_type: paymentType,
        installment_id: installment?.id ?? null,
        amount,
        paid_on: paidOn ?? today,
        payment_method: paymentMethod || null,
        reference: reference.trim() || null,
        notes: notes.trim() || null,
      },
      fallbackError: "Failed to record payment",
    });
    if (result.ok) {
      toast({ title: isForeclosure ? "Loan closed" : "Payment recorded", tone: "success" });
      onSuccess();
      onClose();
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isMobile ? phoneTitle : copy.title}</ModalTitle>
        <ModalDescription>{copy.description}</ModalDescription>
      </ModalHeader>

      <ModalBody>
        {isForeclosure && (
          <NoticeAlert tone="warning">{foreclosureNotice(balance.installments_left)}</NoticeAlert>
        )}
        {installment && (
          <Box2>
            <Row>
              <Text2>Installment</Text2>
              <Text3>#{installment.installment_no}</Text3>
            </Row>
            <Row>
              <Text2>Due</Text2>
              <Text>{formatDate(installment.due_date)}</Text>
            </Row>
            <Row>
              <Text2>Still due</Text2>
              <Text3>
                {formatCurrency(installment.amount_remaining)}
              </Text3>
            </Row>
          </Box2>
        )}

        <Stack>
          <FormField label="Amount (₹)" required error={error === AMOUNT_NEEDED ? error : undefined}>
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

          <FormField label="Paid On">
            {(control) => (
              <DatePicker
                {...control}
                today={today}
                max={today}
                disabled={loading}
                value={paidOn}
                onValueChange={setPaidOn}
              />
            )}
          </FormField>

          <FormField label="Payment Method" htmlFor="payment-method">
            <LookupSelect
              id="payment-method"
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

          <FormField label="Notes">
            {(control) => (
              <Textarea
                {...control}
                rows={2}
                maxLength={500}
                disabled={loading}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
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
        primaryAction={{ label: loading ? "Saving..." : saveLabel, onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />
    </>
  );
};

export const LoanPaymentModal: React.FC<LoanPaymentModalProps> = ({
  isOpen,
  ...rest
}) => (
  <Modal open={isOpen} onOpenChange={(open) => !open && rest.onClose()}>
    <StyledModalContent>
      {isOpen && <LoanPaymentForm {...rest} />}
    </StyledModalContent>
  </Modal>
);

export default LoanPaymentModal;
