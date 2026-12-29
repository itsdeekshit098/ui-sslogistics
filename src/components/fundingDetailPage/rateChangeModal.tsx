"use client";

import { useOptionalToast } from "@ui/components/toast";
import { SaveIcon } from "@ui/icons";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import { Input } from "@ui/components/input";
import { FormField } from "@ui/components/formField";
import { DatePicker } from "@ui/components/datePicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { NumberInput } from "@ui/components/numberInput";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ui/components/select";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { ROI_BASES, type InterestMode } from "@/components/loansPage/loansPage.types";
import { todayInIndia } from "@/lib/dateOnly";
import { Grid, Stack, StyledAlert, StyledModalContent } from "./rateChangeModal.styled";

/** Shown under the field itself; anything the server refuses is shown at the foot. */
const RATE_NEEDED = "Enter the new rate";
const AMOUNT_NEEDED = "Enter the new monthly amount";

export interface RateChangeModalProps {
  isOpen: boolean;
  fundingId: number;
  interestMode: InterestMode;
  onClose: () => void;
  onSuccess: () => void;
}

const RateChangeForm: React.FC<Omit<RateChangeModalProps, "isOpen">> = ({
  fundingId,
  interestMode,
  onClose,
  onSuccess,
}) => {
  const { toast } = useOptionalToast();
  const [roi, setRoi] = useState<number | null>(null);
  const [roiBasis, setRoiBasis] = useState("MONTHLY");
  const [fixedAmount, setFixedAmount] = useState<number | null>(null);
  // The business day in India: the UTC date is still "yesterday" until 05:30.
  const today = todayInIndia();
  const [effectiveFrom, setEffectiveFrom] = useState<string | null>(today);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPercent = interestMode === "PERCENT";

  const handleSubmit = async () => {
    if (isPercent && (roi == null || roi < 0)) {
      setError(RATE_NEEDED);
      return;
    }
    if (!isPercent && (fixedAmount == null || fixedAmount < 0)) {
      setError(AMOUNT_NEEDED);
      return;
    }

    setLoading(true);
    setError(null);

    const result = await callApi(`/api/fundings/${fundingId}/rates`, {
      method: "POST",
      body: {
        roi: isPercent ? roi : null,
        roi_basis: isPercent ? roiBasis : null,
        fixed_interest_amount: isPercent ? null : fixedAmount,
        effective_from: effectiveFrom ?? today,
        note: note.trim() || null,
      },
      fallbackError: "Failed to record rate change",
    });
    if (result.ok) {
      toast({ title: "Rate changed", tone: "success" });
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
        <ModalTitle>Change Rate</ModalTitle>
        <ModalDescription>
          Records a renegotiated rate from a given date. Interest already accrued
          at the old rate stays as it is — only days from the effective date
          onward are charged at the new one.
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack>
          {isPercent ? (
            <Grid>
              <FormField label="New Rate (%)" required error={error === RATE_NEEDED ? error : undefined}>
                {(control) => (
                  <NumberInput
                    {...control}
                    autoFocus
                    min={0}
                    maxDecimals={2}
                    step={0.01}
                    disabled={loading}
                    value={roi}
                    onValueChange={(v) => {
                      setRoi(v);
                      setError(null);
                    }}
                  />
                )}
              </FormField>
              <FormField label="Per" htmlFor="rate-basis">
                <Select disabled={loading} value={roiBasis} onValueChange={setRoiBasis}>
                  <SelectTrigger id="rate-basis">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROI_BASES.map((b) => (
                      <SelectItem key={b.value} value={b.value}>
                        {b.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </Grid>
          ) : (
            <FormField label="New Monthly Interest (₹)" required error={error === AMOUNT_NEEDED ? error : undefined}>
              {(control) => (
                <MoneyInput
                  {...control}
                  autoFocus
                  min={0}
                  disabled={loading}
                  value={fixedAmount}
                  onValueChange={(v) => {
                    setFixedAmount(v);
                    setError(null);
                  }}
                />
              )}
            </FormField>
          )}

          <FormField label="Effective From" required>
            {(control) => (
              <DatePicker
                {...control}
                today={today}
                disabled={loading}
                value={effectiveFrom}
                onValueChange={setEffectiveFrom}
              />
            )}
          </FormField>

          <FormField label="Note">
            {(control) => (
              <Input
                {...control}
                disabled={loading}
                placeholder="e.g. renegotiated over the phone"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
          </FormField>
        </Stack>

        {error && error !== RATE_NEEDED && error !== AMOUNT_NEEDED && (
          <StyledAlert tone="danger" scrollIntoView>
            {error}
          </StyledAlert>
        )}
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: loading ? "Saving..." : "Save Rate", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />
    </>
  );
};

export const RateChangeModal: React.FC<RateChangeModalProps> = ({ isOpen, ...rest }) => (
  <Modal open={isOpen} onOpenChange={(open) => !open && rest.onClose()}>
    <StyledModalContent>
      {isOpen && <RateChangeForm {...rest} />}
    </StyledModalContent>
  </Modal>
);

export default RateChangeModal;
