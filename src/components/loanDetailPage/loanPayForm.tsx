"use client";

import { useState } from "react";
import { FieldRow, FieldStack } from "@/components/desktopParts";
import { emiPayWarnings } from "@/components/loansPage/loansDesktop.utils";
import type { LoanBalance, LoanInstallment, PaymentType } from "@/components/loansPage/loansPage.types";
import { foreclosureNotice } from "@/components/loansPage/loansPage.utils";
import { PaidByFields, type PaidByValue } from "@/components/paidByFields";
import { useFormSave } from "@/hooks/useFormSave";
import { callApi } from "@/lib/callApi";
import { todayInIndia } from "@/lib/dateOnly";
import { formatCurrency, formatDate } from "@/lib/format";
import { Alert } from "@ui/components/alert";
import { DatePicker } from "@ui/components/datePicker";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Modal } from "@ui/components/modal";
import { MoneyInput } from "@ui/components/moneyInput";
import { FormNotice } from "@ui/patterns/formNotice";
import { FigureBox } from "@ui/patterns/recordParts";
import { Quiet } from "@/components/loansPage/loansDesktop.styled";

/** The loan a payment is for, as its form names it. */
export interface PaidLoan {
  id: number;
  /** "State Bank of India" */
  name: string;
  /** "TS 09 UC 1187", or what else tells it apart. */
  detail?: string | null;
}

export interface LoanPayFormProps {
  loan: PaidLoan;
  type: PaymentType;
  /** The EMI being paid, for `EMI`. */
  installment?: LoanInstallment | null;
  /** The number of the oldest EMI not paid yet, to warn when this is a later one. */
  firstUnpaid?: number | null;
  /** The loan's figures from the server; not known where only one EMI is on screen. */
  balance?: LoanBalance | null;
  /** The lender's own figure stands in for the worked-out one, so a payment does not move it. */
  overridden?: boolean;
  onClose: () => void;
  onSaved: () => void;
}

const WORDS: Partial<Record<PaymentType, { title: string; about: string; amount: string; save: string; saved: string }>> = {
  PREPAYMENT: { title: "Prepayment", about: "extra money to bring the loan down", amount: "Extra amount", save: "Save payment", saved: "Payment saved" },
  CHARGE: { title: "Add a charge", about: "a bounce fee or a penalty", amount: "Amount", save: "Save charge", saved: "Charge saved" },
  FORECLOSURE: { title: "Foreclose this loan?", about: "", amount: "Final amount paid", save: "Pay and close loan", saved: "Loan closed" },
};

/** Money paid on a loan, from 768px: an EMI, extra towards it, a charge, or the last payment that closes it. */
export function LoanPayForm({ loan, type, installment, firstUnpaid = null, balance, overridden = false, onClose, onSaved }: LoanPayFormProps) {
  const today = todayInIndia();
  const emi = type === "EMI" ? installment : null;
  const closing = type === "FORECLOSURE";
  const [amount, setAmount] = useState<number | null>(emi ? emi.amount_remaining : closing ? balance?.outstanding || null : null);
  const [date, setDate] = useState<string | null>(today);
  const [paidBy, setPaidBy] = useState<PaidByValue>({ method: "", reference: "" });
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const { saving, error, run } = useFormSave(onSaved, onClose);

  const words = WORDS[type] ?? { title: `Mark EMI ${emi?.installment_no ?? ""} paid`, about: "", amount: "Amount paid", save: "Mark paid", saved: "EMI marked as paid" };
  const over = emi && amount != null && amount > emi.amount_remaining;
  const problems = {
    amount: !amount || amount <= 0 ? "Enter an amount greater than zero" : over ? "This is more than the EMI. For extra money towards the loan, use Prepayment." : undefined,
    date: date ? undefined : "Choose the date",
  };
  const count = Object.values(problems).filter(Boolean).length;
  const warnings = emi ? emiPayWarnings(emi, amount, firstUnpaid) : null;
  const late = type === "PREPAYMENT" ? (balance?.overdue_count ?? 0) : 0;
  const after = balance && amount ? Math.max(0, Math.round((balance.outstanding - amount) * 100) / 100) : balance?.outstanding;

  const save = () => {
    setTried(true);
    if (count > 0) return;
    void run(async () => {
      const result = await callApi(`/api/loans/${loan.id}/payments`, {
        method: "POST",
        body: {
          payment_type: type,
          installment_id: emi?.id ?? null,
          amount,
          paid_on: date,
          payment_method: paidBy.method || null,
          reference: paidBy.reference.trim() || null,
          notes: note.trim() || null,
        },
        fallbackError: "Failed to record payment",
      });
      return result.ok ? null : result.error;
    }, words.saved);
  };

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      busy={saving}
      width={closing ? 560 : 540}
      title={words.title}
      description={[loan.name, words.about || loan.detail].filter(Boolean).join(" · ")}
      secondaryAction={{ label: closing ? "Keep the loan" : "Cancel" }}
      primaryAction={{ label: saving ? "Saving…" : words.save, onClick: save, loading: saving, variant: closing ? "destructive" : "default", "data-testid": "loan-pay-save" }}
    >
      <FieldStack data-testid="loan-pay-form">
        {closing && balance && (
          <Alert tone="warning" icon={null}>
            {foreclosureNotice(balance.installments_left)}
          </Alert>
        )}
        {emi && (
          <FigureBox
            lines={[
              { label: "Due on", value: formatDate(emi.due_date) },
              { label: "EMI", value: formatCurrency(emi.amount_due) },
              emi.amount_paid > 0 && { label: "Paid already", value: `− ${formatCurrency(emi.amount_paid)}` },
              emi.amount_paid > 0 && { label: "Still to pay", value: formatCurrency(emi.amount_remaining), total: true },
            ]}
          />
        )}
        {warnings?.skip && <Alert tone="warning">{warnings.skip}</Alert>}
        {late > 0 && (
          <Alert tone="warning">
            {late} {late === 1 ? "EMI is" : "EMIs are"} overdue. Pay what is overdue first.
          </Alert>
        )}
        <FieldRow>
          <FormField label={words.amount} required error={over || tried ? problems.amount : undefined} hint={closing ? "Change it to the figure in the bank’s letter" : undefined}>
            {(control) => <MoneyInput {...control} min={0} autoFocus placeholder="0" disabled={saving} value={amount} onValueChange={setAmount} />}
          </FormField>
          <FormField label="Paid on" required error={tried ? problems.date : undefined}>
            {(control) => <DatePicker {...control} today={today} max={today} disabled={saving} value={date} onValueChange={setDate} />}
          </FormField>
        </FieldRow>
        {warnings?.part && <Alert tone="warning">{warnings.part}</Alert>}
        {type === "PREPAYMENT" &&
          balance &&
          (overridden ? (
            <Quiet>What is left to pay stays the figure the bank gave, until you change it in Edit loan.</Quiet>
          ) : (
            <FigureBox
              data-testid="loan-pay-after"
              lines={[
                { label: "Left to pay now", value: formatCurrency(balance.outstanding) },
                { label: "Left after this", value: formatCurrency(after ?? 0), total: true },
              ]}
            />
          ))}
        <PaidByFields idPrefix="loan-pay" value={paidBy} onChange={setPaidBy} disabled={saving} />
        <FormField label={type === "CHARGE" ? "What for" : "Note"} optional>
          {(control) => <Input {...control} maxLength={500} disabled={saving} placeholder={type === "CHARGE" ? "Bounce fee for November" : undefined} value={note} onChange={(e) => setNote(e.target.value)} />}
        </FormField>
        {type === "PREPAYMENT" && <Quiet>Your EMI dates stay the same.</Quiet>}
        {type === "CHARGE" && <Quiet>A charge does not reduce the loan. It is shown on its own.</Quiet>}
        {closing && <Quiet>Remember to collect the NOC from the bank and remove its name from the RC.</Quiet>}
        <FormNotice problems={tried ? count : 0} error={error} onRetry={save} retrying={saving} />
      </FieldStack>
    </Modal>
  );
}
