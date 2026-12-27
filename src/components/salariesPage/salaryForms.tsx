"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FieldRow, FieldStack } from "@/components/desktopParts";
import { useFormSave } from "@/hooks/useFormSave";
import { addMonths, todayInIndia } from "@/lib/dateOnly";
import { formatCurrency, formatMonth } from "@/lib/format";
import { Alert } from "@ui/components/alert";
import { Button } from "@ui/components/button";
import { DatePicker } from "@ui/components/datePicker";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Modal } from "@ui/components/modal";
import { MoneyInput } from "@ui/components/moneyInput";
import { MonthPicker } from "@ui/components/monthPicker";
import { NumberInput } from "@ui/components/numberInput";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { FormNotice } from "@ui/patterns/formNotice";
import { FigureBox, FigureLines } from "@ui/patterns/recordParts";
import { cutWords, monthName, payBasisWords } from "./salariesDesktop.utils";
import { settleGapWords } from "./salariesPhone.utils";
import { payProblem, savePay, sendSalary } from "./salaryRequests";
import { SALARY_DESCRIPTION_MAX_LENGTH, type CreateSalaryEntryPayload, type PayType, type SalaryEntryType, type SalaryRow, type SetTripCountPayload, type SettleSalaryPayload } from "./salariesPage.types";

export interface SalaryFormProps {
  row: SalaryRow;
  /** YYYY-MM, the sheet the form was opened from. */
  month: string;
  onClose: () => void;
  /** After the server accepted it. */
  onSaved: () => void;
  /** Opened over the driver's own panel. */
  nested?: boolean;
}

/** An advance given, or a deduction, coming off one month's salary. */
export function SalaryEntryForm({ row, month, type, onClose, onSaved, nested }: SalaryFormProps & { type: SalaryEntryType }) {
  const today = todayInIndia();
  const [amount, setAmount] = useState<number | null>(null);
  const [date, setDate] = useState<string | null>(today);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const { saving, error, run } = useFormSave(onSaved, onClose);
  const advance = type === "ADVANCE";
  const problems = { amount: !amount || amount <= 0 ? "Enter an amount greater than zero" : undefined, date: date ? undefined : "Choose the date" };
  const count = Object.values(problems).filter(Boolean).length;
  const after = row.net_pay != null && amount ? Math.round((row.net_pay - amount) * 100) / 100 : row.net_pay;

  const save = () => {
    setTried(true);
    if (count > 0 || !amount || !date) return;
    const body: CreateSalaryEntryPayload = { entry_type: type, amount, entry_date: date, period_month: month, description: note.trim() || null };
    void run(() => sendSalary(`/api/driver-salaries/${row.driver_id}/entries`, body), advance ? "Advance saved" : "Deduction saved");
  };

  return (
    <Modal
      open
      nested={nested}
      onOpenChange={(open) => !open && onClose()}
      busy={saving}
      width={500}
      title={advance ? "Give an advance" : "Add a deduction"}
      description={`${row.name} · comes off the ${monthName(month)} salary`}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: saving ? "Saving…" : "Save", onClick: save, loading: saving, "data-testid": "salary-entry-save" }}
    >
      <FieldStack>
        <FieldRow>
          <FormField label="Amount" required error={tried ? problems.amount : undefined}>
            {(control) => <MoneyInput {...control} min={0} autoFocus placeholder="0" disabled={saving} value={amount} onValueChange={setAmount} />}
          </FormField>
          <FormField label={advance ? "Given on" : "Date"} required error={tried ? problems.date : undefined}>
            {(control) => <DatePicker {...control} today={today} max={today} disabled={saving} value={date} onValueChange={setDate} />}
          </FormField>
        </FieldRow>
        <FormField label={advance ? "Note" : "Reason"} optional>
          {(control) => (
            <Input
              {...control}
              maxLength={SALARY_DESCRIPTION_MAX_LENGTH}
              disabled={saving}
              placeholder={advance ? "Cash for a family function" : "Damage, fine"}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          )}
        </FormField>
        {row.net_pay != null && (
          <FigureBox
            data-testid="salary-entry-after"
            lines={[
              { label: "Pay before", value: formatCurrency(row.net_pay) },
              { label: "Pay after", value: formatCurrency(after ?? 0), tone: (after ?? 0) < 0 ? "danger" : undefined, total: true },
            ]}
          />
        )}
        {row.net_pay != null && row.net_pay > 0 && (after ?? 0) < 0 && <Alert tone="warning">This is more than the pay for the month. The rest carries on to next month.</Alert>}
        <FormNotice problems={tried ? count : 0} error={error} onRetry={save} retrying={saving} />
      </FieldStack>
    </Modal>
  );
}

/** Closing a month: what is owed, what is handed over, and where any difference goes. */
export function SalaryPayForm({ row, month, onClose, onSaved, nested }: SalaryFormProps) {
  const router = useRouter();
  const netPay = row.net_pay ?? 0;
  // More advances than pay can't be handed over; start from zero.
  const [amount, setAmount] = useState<number | null>(Math.max(netPay, 0));
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const { saving, error, run } = useFormSave(onSaved, onClose);
  const problem = amount == null || amount < 0 ? "Enter the amount actually paid" : undefined;
  const gap = settleGapWords(amount, netPay, addMonths(month, 1));
  const unmarked = row.pay_type === "PER_TRIP" ? 0 : row.unmarked_days;
  const cuts = cutWords(row);

  const save = () => {
    setTried(true);
    if (problem || amount == null) return;
    const body: SettleSalaryPayload = { period_month: month, amount_paid: amount, note: note.trim() || null };
    void run(() => sendSalary(`/api/driver-salaries/${row.driver_id}/settle`, body), "Salary marked as paid");
  };

  return (
    <Modal
      open
      nested={nested}
      onOpenChange={(open) => !open && onClose()}
      busy={saving}
      width={500}
      title={`Pay ${row.name}`}
      description={formatMonth(month)}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: saving ? "Saving…" : "Mark as paid", onClick: save, loading: saving, "data-testid": "salary-pay-save" }}
    >
      <FieldStack data-testid="salary-pay-form">
        <FigureBox
          lines={[
            { label: row.pay_type === "PER_TRIP" ? "Trips" : "Salary", value: payBasisWords(row) },
            row.pay_type === "MONTHLY" && { label: `Days cut${cuts ? ` · ${cuts}` : ""}`, value: `− ${formatCurrency(row.attendance_cut)}` },
            { label: "Advances", value: `− ${formatCurrency(row.advances)}` },
            row.deductions > 0 && { label: "Deductions", value: `− ${formatCurrency(row.deductions)}` },
            row.owed_from_last_month > 0 && { label: "Owed from last month", value: `+ ${formatCurrency(row.owed_from_last_month)}` },
            { label: "Net pay", value: formatCurrency(netPay), tone: netPay < 0 ? "danger" : undefined, total: true },
          ]}
        />
        <FormField label="Amount paid" required error={tried ? problem : undefined}>
          {(control) => <MoneyInput {...control} min={0} autoFocus disabled={saving} value={amount} onValueChange={setAmount} />}
        </FormField>
        {gap && (
          <Alert tone="primary" data-testid="settle-gap">
            {gap}
          </Alert>
        )}
        {unmarked > 0 && (
          <Alert
            tone="warning"
            verticalAlign="middle"
            action={
              <Button variant="outline" size="sm" disabled={saving} onClick={() => router.push(`/admin/attendance?view=month&month=${month}`)}>
                Mark {unmarked === 1 ? "it" : "them"}
              </Button>
            }
          >
            {unmarked} {unmarked === 1 ? "day has" : "days have"} no attendance marked. {unmarked === 1 ? "It is" : "They are"} being paid in full.
          </Alert>
        )}
        <FormField label="Note" optional>
          {(control) => <Input {...control} maxLength={SALARY_DESCRIPTION_MAX_LENGTH} disabled={saving} placeholder="Cash, UPI number" value={note} onChange={(e) => setNote(e.target.value)} />}
        </FormField>
        <Alert tone="neutral">
          This locks {monthName(month)} for {row.name}. You can undo it until {monthName(addMonths(month, 1))} is paid.
        </Alert>
        <FormNotice problems={tried && problem ? 1 : 0} error={error} onRetry={save} retrying={saving} />
      </FieldStack>
    </Modal>
  );
}

const PAY_KINDS = [
  { key: "MONTHLY", label: "Monthly salary" },
  { key: "PER_TRIP", label: "Per trip" },
];

/** How a driver is paid, and how much, from a month onward. */
export function SalarySetForm({ row, month, onClose, onSaved, nested, daysInMonth }: SalaryFormProps & { daysInMonth: number }) {
  const currentOf = (kind: PayType) => (kind === row.pay_type ? (kind === "PER_TRIP" ? row.rate_per_trip : row.monthly_salary) : null);
  const [kind, setKind] = useState<PayType>(row.pay_type);
  const [amount, setAmount] = useState<number | null>(currentOf(row.pay_type));
  const [from, setFrom] = useState<string | null>(month);
  const [tried, setTried] = useState(false);
  const { saving, error, run } = useFormSave(onSaved, onClose);
  const problem = payProblem(kind, amount, from);
  const perTrip = kind === "PER_TRIP";
  const oneDay = !perTrip && amount ? Math.round(amount / daysInMonth) : null;

  const save = () => {
    setTried(true);
    if (problem || amount == null || !from) return;
    void run(() => savePay(row, kind, amount, from), "Pay saved");
  };

  return (
    <Modal
      open
      nested={nested}
      onOpenChange={(open) => !open && onClose()}
      busy={saving}
      width={500}
      title={`Set pay for ${row.name}`}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: saving ? "Saving…" : "Save", onClick: save, loading: saving, "data-testid": "salary-set-save" }}
    >
      <FieldStack>
        <FormField label="How is this driver paid?" required>
          {() => (
            <SegmentedControl
              aria-label="How is this driver paid?"
              idPrefix="salary-kind"
              fullWidth
              disabled={saving}
              items={PAY_KINDS}
              value={kind}
              onValueChange={(next) => {
                setKind(next as PayType);
                // A month's salary is not a rate for a trip, so one is never carried into the other.
                setAmount(currentOf(next as PayType));
              }}
            />
          )}
        </FormField>
        <FormField
          label={perTrip ? "Amount for a trip" : "Salary for a month"}
          required
          error={tried && problem && from ? problem : undefined}
          hint={
            perTrip
              ? "Enter the trips each month. Days absent do not cut the pay."
              : oneDay
                ? `One absent or leave day in ${monthName(month)} takes off about ${formatCurrency(oneDay)}.`
                : "Each absent or leave day cuts one day’s pay."
          }
        >
          {(control) => <MoneyInput {...control} min={0} autoFocus placeholder="0" disabled={saving} value={amount} onValueChange={setAmount} />}
        </FormField>
        <FormField label="From month" required error={tried && !from ? "Choose the month it starts from" : undefined} hint="Months before this keep the old pay">
          {(control) => <MonthPicker {...control} currentMonth={todayInIndia().slice(0, 7)} disabled={saving} value={from} onValueChange={setFrom} />}
        </FormField>
        <FormNotice problems={tried && problem ? 1 : 0} error={error} onRetry={save} retrying={saving} />
      </FieldStack>
    </Modal>
  );
}

/** How many trips a driver paid per trip ran this month; corrected in place. */
export function SalaryTripsForm({ row, month, onClose, onSaved, nested }: SalaryFormProps) {
  const [count, setCount] = useState<number | null>(row.trip_count);
  const [tried, setTried] = useState(false);
  const { saving, error, run } = useFormSave(onSaved, onClose);
  const problem = count == null || count < 0 ? "Enter a whole number of trips (0 or more)" : undefined;

  const save = () => {
    setTried(true);
    if (problem || count == null) return;
    const body: SetTripCountPayload = { period_month: month, trip_count: count };
    void run(() => sendSalary(`/api/driver-salaries/${row.driver_id}/trip-count`, body), "Trips saved");
  };

  return (
    <Modal
      open
      nested={nested}
      onOpenChange={(open) => !open && onClose()}
      busy={saving}
      width={500}
      title={`Trips of ${row.name}`}
      description={row.rate_per_trip != null ? `${formatCurrency(row.rate_per_trip)} for each trip` : undefined}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: saving ? "Saving…" : "Save trips", onClick: save, loading: saving, "data-testid": "salary-trips-save" }}
    >
      <FieldStack>
        <FormField label={`Trips in ${monthName(month)}`} required error={tried ? problem : undefined}>
          {(control) => <NumberInput {...control} min={0} autoFocus placeholder="0" disabled={saving} value={count} onValueChange={setCount} />}
        </FormField>
        {row.rate_per_trip != null && <FigureLines lines={[{ label: "Pay for these trips", value: formatCurrency((count ?? 0) * row.rate_per_trip), total: true }]} />}
        <Alert tone="neutral">You can change this until the month is paid.</Alert>
        <FormNotice problems={tried && problem ? 1 : 0} error={error} onRetry={save} retrying={saving} />
      </FieldStack>
    </Modal>
  );
}
