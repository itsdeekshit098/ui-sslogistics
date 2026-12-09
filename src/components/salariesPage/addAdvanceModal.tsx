"use client";

import { useOptionalToast } from "@ui/components/toast";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { FormField } from "@ui/components/formField";
import { DatePicker } from "@ui/components/datePicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { FormCard } from "@ui/components/formCard";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { Modal, ModalBody, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@ui/components/modal";
import { formatMonth } from "@/lib/format";
import { todayInIndia } from "@/lib/dateOnly";
import {
  SALARY_DESCRIPTION_MAX_LENGTH,
  type CreateSalaryEntryPayload,
} from "./salariesPage.types";
import { Box2, Grid, Paragraph2, StyledModalContent } from "./addAdvanceModal.styled";

export interface AddAdvanceModalProps {
  driverId: number;
  driverName: string;
  /** YYYY-MM — the sheet the modal was opened from; the entry comes out of this month. */
  month: string;
  onClose: () => void;
  /** Called after a successful save, so the sheet behind can reload. */
  onSaved: () => void;
}

/**
 * A fast path for the one most-used salary action: recording an advance
 * against a driver, right from their row, without opening the full
 * SalaryDriverModal (salary rate history, attendance breakdown, entries list).
 */
export const AddAdvanceModal: React.FC<AddAdvanceModalProps> = ({
  driverId,
  driverName,
  month,
  onClose,
  onSaved,
}) => {
  const { toast } = useOptionalToast();
  const [amount, setAmount] = useState<number | null>(null);
  // The business day in India: the UTC date is still "yesterday" until 05:30.
  const today = todayInIndia();
  const [entryDate, setEntryDate] = useState<string | null>(today);
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const isMobile = useIsMobile();
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (amount == null || amount <= 0) {
      setError("Enter an amount greater than zero");
      return;
    }
    setSaving(true);
    setError(null);
    const payload: CreateSalaryEntryPayload = {
      entry_type: "ADVANCE",
      amount,
      entry_date: entryDate ?? today,
      period_month: month,
      description: description.trim() || null,
    };
    const result = await callApi(`/api/driver-salaries/${driverId}/entries`, {
      method: "POST",
      body: payload,
      fallbackError: "Failed to save",
    });
    if (!result.ok) {
      setError(result.error);
      setSaving(false);
      return;
    }
    toast({ title: "Entry added", tone: "success" });
    onSaved();
    onClose();
  };

  return (
    <Modal open onOpenChange={(open) => !open && !saving && onClose()}>
      <StyledModalContent>
        <ModalHeader>
          <ModalTitle>{isMobile ? "Give advance" : `Add advance — ${driverName}`}</ModalTitle>
          <ModalDescription>
            {isMobile ? `${driverName} · from ${formatMonth(month)}’s pay` : `Against ${formatMonth(month)}’s salary`}
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <Box2>
            <FormCard>
            <Grid>
              <FormField label={isMobile ? "Amount" : "Amount (₹)"}>
                {(control) => (
                  <MoneyInput
                    {...control}
                    min={0}
                    autoFocus
                    placeholder="Enter amount"
                    disabled={saving}
                    value={amount}
                    onValueChange={(v) => {
                      setAmount(v);
                      setError(null);
                    }}
                  />
                )}
              </FormField>
              <FormField label="Given on">
                {(control) => (
                  <DatePicker
                    {...control}
                    today={today}
                    max={today}
                    disabled={saving}
                    value={entryDate}
                    onValueChange={setEntryDate}
                  />
                )}
              </FormField>
            </Grid>
            <FormField label={isMobile ? "Note" : "Note (optional)"}>
              {(control) => (
                <Input
                  {...control}
                  maxLength={SALARY_DESCRIPTION_MAX_LENGTH}
                  disabled={saving}
                  placeholder="e.g. cash for family function"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              )}
            </FormField>
            </FormCard>
            {error && (
              <Paragraph2 role="alert">
                {error}
              </Paragraph2>
            )}
          </Box2>
        </ModalBody>
        <ModalFooter busy={saving}>
          <Button variant="ghost" size="sm" disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" disabled={saving} onClick={save}>
            {saving ? "Saving…" : isMobile ? "Save advance" : "Record advance"}
          </Button>
        </ModalFooter>
      </StyledModalContent>
    </Modal>
  );
};

export default AddAdvanceModal;
