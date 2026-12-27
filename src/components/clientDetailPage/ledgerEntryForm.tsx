"use client";

import { useState } from "react";
import { LEDGER_DESCRIPTION_MAX_LENGTH, type ClientBalance } from "@/components/clientsPage/clientsPage.types";
import { FieldRow, FieldStack } from "@/components/desktopParts";
import { PaidByFields, type PaidByValue } from "@/components/paidByFields";
import { useFormSave } from "@/hooks/useFormSave";
import { callApi } from "@/lib/callApi";
import { todayInIndia } from "@/lib/dateOnly";
import { formatCurrency } from "@/lib/format";
import { Alert } from "@ui/components/alert";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { DatePicker } from "@ui/components/datePicker";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Modal } from "@ui/components/modal";
import { MonthPicker } from "@ui/components/monthPicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { FormNotice } from "@ui/patterns/formNotice";
import { FigureBox } from "@ui/patterns/recordParts";
import { owedAfter } from "./ledgerEntryForm.utils";

export interface LedgerEntryFormProps {
  client: { id: number; name: string };
  balance: Pick<ClientBalance, "outstanding" | "advance_amount"> | null;
  kind: "BILL" | "PAYMENT";
  onClose: () => void;
  onSaved: () => void;
}

/** A bill to a client, or a payment from them, from 768px, with what it does to what they owe. */
export function LedgerEntryForm({ client, balance, kind, onClose, onSaved }: LedgerEntryFormProps) {
  const isBill = kind === "BILL";
  const today = todayInIndia();
  const [amount, setAmount] = useState<number | null>(null);
  const [date, setDate] = useState<string | null>(today);
  const [billNo, setBillNo] = useState("");
  const [month, setMonth] = useState<string | null>(null);
  const [paidBy, setPaidBy] = useState<PaidByValue>({ method: "", reference: "" });
  const [what, setWhat] = useState("");
  const [tried, setTried] = useState(false);
  const { saving, error, run } = useFormSave(onSaved, onClose);

  const held = Number(balance?.advance_amount ?? 0);
  const owes = held > 0 ? -held : Number(balance?.outstanding ?? 0);
  const { now, after, advance } = owedAfter(owes, isBill ? (amount ?? 0) : -(amount ?? 0));
  const problems = {
    amount: amount && amount > 0 ? undefined : "Enter an amount greater than zero",
    date: date ? undefined : "Choose the date",
  };
  const count = Object.values(problems).filter(Boolean).length;

  const save = () => {
    setTried(true);
    if (count > 0) return;
    void run(async () => {
      const result = await callApi(`/api/clients/${client.id}/entries`, {
        method: "POST",
        body: {
          entry_type: kind,
          amount,
          entry_date: date,
          invoice_no: isBill ? billNo.trim() || null : null,
          period_month: isBill ? month : null,
          payment_method: isBill ? null : paidBy.method || null,
          reference: paidBy.reference.trim() || null,
          description: what.trim() || null,
        },
        fallbackError: "Failed to save",
      });
      return result.ok ? null : result.error;
    }, isBill ? "Bill saved" : "Payment saved");
  };

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      busy={saving}
      width={540}
      title={isBill ? "Add a bill" : "Record a payment"}
      description={client.name}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: saving ? "Saving…" : isBill ? "Save bill" : "Save payment", onClick: save, loading: saving, "data-testid": "ledger-entry-save" }}
    >
      <FieldStack data-testid="ledger-entry-form">
        <FieldRow>
          <FormField label="Amount" required error={tried ? problems.amount : undefined}>
            {(control) => <MoneyInput {...control} autoFocus min={0} placeholder="0" disabled={saving} value={amount} onValueChange={setAmount} />}
          </FormField>
          <FormField label={isBill ? "Bill date" : "Received on"} required error={tried ? problems.date : undefined}>
            {(control) => <DatePicker {...control} today={today} max={today} disabled={saving} value={date} onValueChange={setDate} />}
          </FormField>
        </FieldRow>
        {!isBill && owes > 0.004 && (
          <Box>
            <Button variant="tonal" disabled={saving} onClick={() => setAmount(owes)}>
              All of it, {formatCurrency(owes)}
            </Button>
          </Box>
        )}
        <FigureBox
          lines={[
            { label: now.label("now"), value: formatCurrency(now.amount) },
            { label: after.label("after this"), value: formatCurrency(after.amount), total: true },
          ]}
        />
        {!isBill && advance > 0.004 && <Alert tone="neutral">{formatCurrency(advance)} more than they owe. It is kept as their advance.</Alert>}
        {isBill ? (
          <>
            <FieldRow>
              <FormField label="Bill number" optional>
                {(control) => <Input {...control} disabled={saving} placeholder="INV-2026-1201" maxLength={100} value={billNo} onChange={(e) => setBillNo(e.target.value)} />}
              </FormField>
              <FormField label="For which month" optional>
                {(control) => <MonthPicker {...control} currentMonth={today.slice(0, 7)} clearable disabled={saving} value={month} onValueChange={setMonth} />}
              </FormField>
            </FieldRow>
            <FormField label="Reference" optional>
              {(control) => <Input {...control} disabled={saving} placeholder="Order or contract number" maxLength={100} value={paidBy.reference} onChange={(e) => setPaidBy({ ...paidBy, reference: e.target.value })} />}
            </FormField>
          </>
        ) : (
          <PaidByFields idPrefix="entry" value={paidBy} onChange={setPaidBy} disabled={saving} />
        )}
        <FormField label="What for" optional>
          {(control) => <Input {...control} disabled={saving} placeholder="Monthly staff transport" maxLength={LEDGER_DESCRIPTION_MAX_LENGTH} value={what} onChange={(e) => setWhat(e.target.value)} />}
        </FormField>
        <FormNotice problems={tried ? count : 0} error={error} onRetry={save} retrying={saving} />
      </FieldStack>
    </Modal>
  );
}
