"use client";

import { useSavedToast } from "@/hooks/useSavedToast";
import { SaveIcon } from "@ui/icons";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import { Input } from "@ui/components/input";
import { FormField } from "@ui/components/formField";
import { DatePicker } from "@ui/components/datePicker";
import { MonthPicker } from "@ui/components/monthPicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { Textarea } from "@ui/components/textarea";
import { LookupSelect } from "@/components/lookupSelect";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { LEDGER_DESCRIPTION_MAX_LENGTH } from "@/components/clientsPage/clientsPage.types";
import { formatCurrency } from "@/lib/format";
import { todayInIndia } from "@/lib/dateOnly";
import { Pressable, Stack, StyledAlert, StyledModalContent } from "./ledgerEntryModal.styled";

/** Shown under the amount itself; anything the server refuses is shown at the foot. */
const AMOUNT_NEEDED = "Enter an amount greater than zero";

export interface LedgerEntryModalProps {
  isOpen: boolean;
  clientId: number;
  kind: "BILL" | "PAYMENT";
  /** Current outstanding, offered as the default when settling in full. */
  outstanding?: number;
  /** The client's name, the sheet's title on a phone. */
  clientName?: string;
  onClose: () => void;
  onSuccess: () => void;
}

const LedgerEntryForm: React.FC<Omit<LedgerEntryModalProps, "isOpen">> = ({
  clientId,
  kind,
  outstanding = 0,
  clientName,
  onClose,
  onSuccess,
}) => {
  const saved = useSavedToast();
  const isBill = kind === "BILL";
  const isMobile = useIsMobile();

  const [amount, setAmount] = useState<number | null>(null);
  // The business day in India: the UTC date is still "yesterday" until 05:30.
  const today = todayInIndia();
  const [entryDate, setEntryDate] = useState<string | null>(today);
  const [invoiceNo, setInvoiceNo] = useState("");
  const [periodMonth, setPeriodMonth] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [reference, setReference] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (amount == null || amount <= 0) {
      setError(AMOUNT_NEEDED);
      return;
    }

    setLoading(true);
    setError(null);

    const result = await callApi(`/api/clients/${clientId}/entries`, {
      method: "POST",
      body: {
        entry_type: kind,
        amount,
        entry_date: entryDate ?? today,
        invoice_no: isBill ? invoiceNo.trim() || null : null,
        period_month: isBill ? periodMonth : null,
        payment_method: isBill ? null : paymentMethod || null,
        reference: reference.trim() || null,
        description: description.trim() || null,
      },
      fallbackError: "Failed to save",
    });
    if (result.ok) {
      saved(isBill ? "Bill added" : "Payment saved", "Entry recorded");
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
        <ModalTitle>{isMobile && clientName ? clientName : isBill ? "Add Bill" : "Record Payment"}</ModalTitle>
        <ModalDescription>
          {isMobile && clientName
            ? `${isBill ? "Add a bill" : "Got a payment"}${outstanding > 0.004 ? ` · owes ${formatCurrency(outstanding)}` : ""}`
            : isBill
            ? "A new bill on this client's account. It adds to whatever is already outstanding."
            : "Money received from this client. It comes off their account — it does not have to match any particular bill."}
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack>
          <FormField label={isMobile ? (isBill ? "Bill amount" : "Amount received") : "Amount (₹)"} required error={error === AMOUNT_NEEDED ? error : undefined}>
            {(control) => (
              <>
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
                {!isBill && outstanding > 0 && (
                  <Pressable
                    type="button"
                    onClick={() => setAmount(outstanding)}
                  >
                    Settle in full — {formatCurrency(outstanding)}
                  </Pressable>
                )}
              </>
            )}
          </FormField>

          <FormField label="Date">
            {(control) => (
              <DatePicker
                {...control}
                today={today}
                max={today}
                disabled={loading}
                value={entryDate}
                onValueChange={setEntryDate}
              />
            )}
          </FormField>

          {isBill ? (
            <>
              <FormField label="Invoice No. (optional)">
                {(control) => (
                  <Input
                    {...control}
                    disabled={loading}
                    maxLength={100}
                    value={invoiceNo}
                    onChange={(e) => setInvoiceNo(e.target.value)}
                  />
                )}
              </FormField>

              <FormField label="Billing Month (optional)">
                {(control) => (
                  <MonthPicker
                    {...control}
                    currentMonth={today.slice(0, 7)}
                    clearable
                    disabled={loading}
                    value={periodMonth}
                    onValueChange={setPeriodMonth}
                  />
                )}
              </FormField>
            </>
          ) : (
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
          )}

          <FormField label="Reference">
            {(control) => (
              <Input
                {...control}
                disabled={loading}
                placeholder={isBill ? "PO / contract no." : "UTR / cheque no."}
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
                maxLength={LEDGER_DESCRIPTION_MAX_LENGTH}
                disabled={loading}
                placeholder={isBill ? "e.g. July hire charges" : ""}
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
        primaryAction={{ label: loading ? "Saving..." : isMobile ? "Save" : isBill ? "Add Bill" : "Record Payment", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />
    </>
  );
};

export const LedgerEntryModal: React.FC<LedgerEntryModalProps> = ({
  isOpen,
  ...rest
}) => (
  <Modal open={isOpen} onOpenChange={(open) => !open && rest.onClose()}>
    <StyledModalContent>
      {isOpen && <LedgerEntryForm {...rest} />}
    </StyledModalContent>
  </Modal>
);

export default LedgerEntryModal;
