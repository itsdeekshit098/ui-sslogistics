"use client";

import { Alert } from "@ui/components/alert";
import { FormCard } from "@ui/components/formCard";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Modal, ModalBody, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@ui/components/modal";
import { Money } from "@ui/components/money";
import { MoneyInput } from "@ui/components/moneyInput";
import { Text } from "@ui/components/text";
import { addMonths } from "@/lib/dateOnly";
import { formatMonth } from "@/lib/format";
import { settleGapWords } from "./salariesPhone.utils";
import { SALARY_DESCRIPTION_MAX_LENGTH } from "./salariesPage.types";
import { Content, NetPay, Stack } from "./settleSheet.styled";

export interface SettleSheetProps {
  open: boolean;
  driverName: string;
  /** YYYY-MM, the month being paid. */
  month: string;
  netPay: number;
  /** Days with no mark: paid in full, so worth a look first. 0 for a per-trip driver. */
  unmarkedDays: number;
  amount: number | null;
  onAmountChange: (amount: number | null) => void;
  note: string;
  onNoteChange: (note: string) => void;
  error: string | null;
  saving: boolean;
  onClose: () => void;
  onSave: () => void;
}

/** Paying one driver's month on a phone: the net pay, what is being handed over, and where any difference goes. */
export function SettleSheet({ open, driverName, month, netPay, unmarkedDays, amount, onAmountChange, note, onNoteChange, error, saving, onClose, onSave }: SettleSheetProps) {
  const gap = settleGapWords(amount, netPay, addMonths(month, 1));
  const monthName = formatMonth(month).split(" ")[0];
  return (
    <Modal open={open} onOpenChange={(next) => !next && !saving && onClose()} nested busy={saving}>
      <Content>
        <ModalHeader>
          <ModalTitle>Pay {driverName}</ModalTitle>
          <ModalDescription>{formatMonth(month)}</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <Stack data-testid="settle-sheet">
            {error && (
              <Alert tone="danger" scrollIntoView>
                {error}
              </Alert>
            )}
            {unmarkedDays > 0 && (
              <Alert tone="warning">
                {unmarkedDays} {unmarkedDays === 1 ? "day has" : "days have"} no attendance marked. {unmarkedDays === 1 ? "It is" : "They are"} being paid in full. Mark
                attendance first if the driver was absent.
              </Alert>
            )}
            <FormCard>
              <NetPay>
                <Text>Net pay for {monthName}</Text>
                <Money value={netPay} tone={netPay < 0 ? "negative" : "neutral"} />
              </NetPay>
              <FormField label="Amount you are paying" required>
                {(control) => <MoneyInput {...control} min={0} disabled={saving} value={amount} onValueChange={onAmountChange} />}
              </FormField>
              {gap && (
                <Alert tone="warning" data-testid="settle-gap">
                  {gap}
                </Alert>
              )}
              <FormField label="Note">
                {(control) => (
                  <Input
                    {...control}
                    maxLength={SALARY_DESCRIPTION_MAX_LENGTH}
                    disabled={saving}
                    placeholder="Optional"
                    value={note}
                    onChange={(e) => onNoteChange(e.target.value)}
                  />
                )}
              </FormField>
            </FormCard>
            <Text>{monthName} is locked after this. You can undo it from the same place.</Text>
          </Stack>
        </ModalBody>
        <ModalFooter primaryAction={{ label: "Mark as paid", onClick: onSave, loading: saving, "data-testid": "settle-save" }} />
      </Content>
    </Modal>
  );
}
