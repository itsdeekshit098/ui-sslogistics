"use client";

import { useState } from "react";
import { FieldRow, FieldStack } from "@/components/desktopParts";
import { rateWords } from "@/components/loansPage/loanPhoneRow.utils";
import { ROI_BASES, type Funding, type FundingEntryType } from "@/components/loansPage/loansPage.types";
import { Quiet } from "@/components/loansPage/loansDesktop.styled";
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
import { NumberInput } from "@ui/components/numberInput";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { FormNotice } from "@ui/patterns/formNotice";
import { FigureBox } from "@ui/patterns/recordParts";
import { entryFormWords } from "./fundingEntryPhone.utils";
import { entryFigures, entryTitle, monthInterest, partyName } from "./fundingForms.utils";

interface FundingFormProps {
  /** The private loan, with the server's figures on it. */
  funding: Funding;
  onClose: () => void;
  onSaved: () => void;
}

/** Interest or principal moving on a private loan, from 768px, borrowed or lent. */
export function FundingEntryForm({ funding, type, onClose, onSaved }: FundingFormProps & { type: FundingEntryType }) {
  const today = todayInIndia();
  const lent = funding.direction === "LENT";
  const due = funding.computed?.interest_due ?? 0;
  const left = funding.computed?.principal_outstanding ?? 0;
  const [amount, setAmount] = useState<number | null>(type === "INTEREST_PAID" && due > 0.004 ? Math.round(due * 100) / 100 : null);
  const [date, setDate] = useState<string | null>(today);
  const [paidBy, setPaidBy] = useState<PaidByValue>({ method: "", reference: "" });
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const { saving, error, run } = useFormSave(onSaved, onClose);

  const words = entryFormWords(type, funding.direction, {
    interestDue: due,
    principalLeft: left,
    rate: rateWords(funding.current_rate, funding.interest_mode),
    fixed: funding.interest_mode === "FIXED",
  });
  const { lines, warning } = entryFigures(funding, type, amount ?? 0);
  const problems = {
    amount: amount && amount > 0 ? undefined : "Enter an amount greater than zero",
    date: date ? undefined : "Choose the date",
  };
  const count = Object.values(problems).filter(Boolean).length;

  const save = () => {
    setTried(true);
    if (count > 0) return;
    void run(async () => {
      const result = await callApi(`/api/fundings/${funding.id}/entries`, {
        method: "POST",
        body: {
          entry_type: type,
          amount,
          entry_date: date,
          payment_method: paidBy.method || null,
          reference: paidBy.reference.trim() || null,
          description: note.trim() || null,
        },
        fallbackError: "Failed to record entry",
      });
      return result.ok ? null : result.error;
    }, words.saved);
  };

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      busy={saving}
      width={540}
      title={entryTitle(funding, type)}
      description={type === "INTEREST_PAID" ? `${lent ? "Money lent" : "Private loan"} · principal left ${formatCurrency(left)}` : (rateWords(funding.current_rate, funding.interest_mode) ?? undefined)}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: saving ? "Saving…" : "Save", onClick: save, loading: saving, "data-testid": "funding-entry-save" }}
    >
      <FieldStack data-testid="funding-entry-form">
        <FieldRow>
          <FormField label={words.amountLabel} required error={tried ? problems.amount : undefined}>
            {(control) => <MoneyInput {...control} min={0} autoFocus placeholder="0" disabled={saving} value={amount} onValueChange={setAmount} />}
          </FormField>
          <FormField label="Date" required error={tried ? problems.date : undefined} hint="An older date is fine. Interest is worked out again.">
            {(control) => <DatePicker {...control} today={today} disabled={saving} value={date} onValueChange={setDate} />}
          </FormField>
        </FieldRow>
        <FigureBox lines={lines} />
        {warning && <Alert tone="warning">{warning}</Alert>}
        {type === "PRINCIPAL_REPAID" && due > 0.004 && (
          <Alert tone="neutral">
            {formatCurrency(due)} of interest is also {lent ? "to collect" : "due"}. This payment does not cover it.
          </Alert>
        )}
        <PaidByFields idPrefix="funding-entry" label={(type === "PRINCIPAL_TAKEN") !== lent ? "Received by" : "Paid by"} value={paidBy} onChange={setPaidBy} disabled={saving} />
        <FormField label="Note" optional>
          {(control) => <Input {...control} maxLength={500} disabled={saving} value={note} onChange={(e) => setNote(e.target.value)} />}
        </FormField>
        <FormNotice problems={tried ? count : 0} error={error} onRetry={save} retrying={saving} />
      </FieldStack>
    </Modal>
  );
}

/** A new interest from a day on: a percentage a month or a year, or a fixed amount, as the loan was agreed. */
export function FundingRateForm({ funding, onClose, onSaved }: FundingFormProps) {
  const today = todayInIndia();
  const percent = funding.interest_mode === "PERCENT";
  const [rate, setRate] = useState<number | null>(null);
  const [basis, setBasis] = useState<string>(funding.current_rate?.roi_basis ?? "MONTHLY");
  const [from, setFrom] = useState<string | null>(today);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const { saving, error, run } = useFormSave(onSaved, onClose);

  const left = funding.computed?.principal_outstanding ?? 0;
  const now = funding.computed?.monthly_interest ?? 0;
  const next = percent ? monthInterest(left, rate, basis) : rate;
  const problems = {
    rate: rate == null ? (percent ? "Enter the new interest" : "Enter the new monthly amount") : undefined,
    from: from ? undefined : "Choose the date it starts",
  };
  const count = Object.values(problems).filter(Boolean).length;

  const save = () => {
    setTried(true);
    if (count > 0) return;
    void run(async () => {
      const result = await callApi(`/api/fundings/${funding.id}/rates`, {
        method: "POST",
        body: {
          roi: percent ? rate : null,
          roi_basis: percent ? basis : null,
          fixed_interest_amount: percent ? null : rate,
          effective_from: from,
          note: note.trim() || null,
        },
        fallbackError: "Failed to record rate change",
      });
      return result.ok ? null : result.error;
    }, "Interest changed");
  };

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      busy={saving}
      width={540}
      title="Change the interest rate"
      description={[partyName(funding), rateWords(funding.current_rate, funding.interest_mode) && `now ${rateWords(funding.current_rate, funding.interest_mode)}`].filter(Boolean).join(" · ")}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: saving ? "Saving…" : "Save rate", onClick: save, loading: saving, "data-testid": "funding-rate-save" }}
    >
      <FieldStack>
        <FieldRow>
          <FormField label="New interest" required error={tried ? problems.rate : undefined} hint={percent ? "% of what is left to repay" : "a month"}>
            {(control) =>
              percent ? (
                <NumberInput {...control} autoFocus min={0} maxDecimals={2} step={0.01} disabled={saving} value={rate} onValueChange={setRate} />
              ) : (
                <MoneyInput {...control} autoFocus min={0} placeholder="0" disabled={saving} value={rate} onValueChange={setRate} />
              )
            }
          </FormField>
          <FormField label="From" required error={tried ? problems.from : undefined}>
            {(control) => <DatePicker {...control} today={today} disabled={saving} value={from} onValueChange={setFrom} />}
          </FormField>
        </FieldRow>
        {percent && (
          <FormField label="Charged">
            <SegmentedControl
              fullWidth
              aria-label="Charged"
              idPrefix="funding-rate-basis"
              disabled={saving}
              items={ROI_BASES.map((b) => ({ key: b.value, label: b.label }))}
              value={basis}
              onValueChange={setBasis}
            />
          </FormField>
        )}
        <FigureBox
          lines={[
            { label: "Now, for a month", value: formatCurrency(now) },
            { label: "New, for a month", value: next == null ? "–" : formatCurrency(next), total: true },
          ]}
        />
        <Quiet>Interest before {from ? formatDate(from) : "that date"} stays at the old rate.</Quiet>
        <FormField label="Note" optional>
          {(control) => <Input {...control} maxLength={500} disabled={saving} placeholder="Agreed on the phone" value={note} onChange={(e) => setNote(e.target.value)} />}
        </FormField>
        <FormNotice problems={tried ? count : 0} error={error} onRetry={save} retrying={saving} />
      </FieldStack>
    </Modal>
  );
}
