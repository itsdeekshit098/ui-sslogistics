"use client";

import { useState } from "react";
import { FieldRow, FieldStack } from "@/components/desktopParts";
import { todayInIndia } from "@/lib/dateOnly";
import { formatCurrency } from "@/lib/format";
import { Alert } from "@ui/components/alert";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { FormField } from "@ui/components/formField";
import { Modal } from "@ui/components/modal";
import { MoneyInput } from "@ui/components/moneyInput";
import { MonthPicker } from "@ui/components/monthPicker";
import { useOptionalToast } from "@ui/components/toast";
import { TwoLine } from "@ui/components/twoLine";
import { sendSalary } from "./salaryRequests";
import type { SalaryRow, SetSalaryPayload } from "./salariesPage.types";
import { EntryNote, Quiet, SetRow, SetRows } from "./salariesDesktop.styled";

export interface SetSalariesDesktopProps {
  /** Everyone on the sheet; those paid per trip are named and left out. */
  drivers: SalaryRow[];
  /** YYYY-MM, the sheet it was opened from. */
  month: string;
  onClose: () => void;
  /** Called when at least one salary was saved, so the sheet can reload. */
  onSaved: () => void;
}

const names = (rows: SalaryRow[]) => rows.map((d) => d.name).join(", ");

/**
 * Many monthly salaries at once. Each is saved through the same route as a
 * single one, so its checks apply driver by driver; one that is refused stays
 * on screen with the reason.
 */
export function SetSalariesDesktop({ drivers, month, onClose, onSaved }: SetSalariesDesktopProps) {
  const { toast } = useOptionalToast();
  // Kept as it was when the form opened: a save reloads the sheet behind it.
  const [monthly, setMonthly] = useState(() => drivers.filter((d) => d.pay_type === "MONTHLY" && d.is_active));
  const perTrip = drivers.filter((d) => d.pay_type === "PER_TRIP" && d.is_active);
  const [from, setFrom] = useState<string | null>(month);
  const [everyone, setEveryone] = useState<number | null>(null);
  const [own, setOwn] = useState<Record<number, number | null>>({});
  const [saving, setSaving] = useState(false);
  const [refused, setRefused] = useState<Record<number, string>>({});

  // A driver's own box wins over "everyone", which wins over what they have now.
  const amountFor = (d: SalaryRow) => (own[d.driver_id] !== undefined ? own[d.driver_id] : (everyone ?? d.monthly_salary));
  const changed = monthly.filter((d) => {
    const amount = amountFor(d);
    return amount != null && amount > 0 && amount !== d.monthly_salary;
  });

  const save = async () => {
    if (saving || !from || changed.length === 0) return;
    setSaving(true);
    setRefused({});
    const failures: Record<number, string> = {};
    const done = new Map<number, number>();
    for (const driver of changed) {
      const amount = amountFor(driver) as number;
      const body: SetSalaryPayload = { monthly_salary: amount, effective_month: from };
      const failure = await sendSalary(`/api/driver-salaries/${driver.driver_id}/rates`, body);
      if (failure) failures[driver.driver_id] = failure;
      else done.set(driver.driver_id, amount);
    }
    setSaving(false);
    if (done.size > 0) {
      toast({ title: done.size === 1 ? "1 salary saved" : `${done.size} salaries saved`, tone: "success" });
      onSaved();
    }
    if (Object.keys(failures).length === 0) {
      onClose();
      return;
    }
    setMonthly((rows) => rows.map((d) => (done.has(d.driver_id) ? { ...d, monthly_salary: done.get(d.driver_id) as number } : d)));
    setRefused(failures);
  };

  const failed = Object.keys(refused).length;
  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      busy={saving}
      width={640}
      title="Set salaries"
      description={`Drivers paid each month.${perTrip.length > 0 ? ` ${names(perTrip)} ${perTrip.length === 1 ? "is" : "are"} paid per trip, so not here.` : ""}`}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{
        label: saving ? "Saving…" : changed.length === 0 ? "Nothing changed" : changed.length === 1 ? "Save 1 salary" : `Save ${changed.length} salaries`,
        onClick: () => void save(),
        disabled: changed.length === 0 || !from,
        loading: saving,
        "data-testid": "salaries-set-save",
      }}
    >
      <FieldStack>
        <FieldRow>
          <FormField label="Starting from" required error={from ? undefined : "Choose the month"} hint="Months before this keep the old pay">
            {(control) => <MonthPicker {...control} currentMonth={todayInIndia().slice(0, 7)} disabled={saving} value={from} onValueChange={setFrom} />}
          </FormField>
          <FormField label="Same salary for everyone" optional>
            {(control) => <MoneyInput {...control} min={0} placeholder="0" disabled={saving} value={everyone} onValueChange={setEveryone} />}
          </FormField>
        </FieldRow>
        {monthly.length === 0 ? (
          <Quiet>No active driver is paid by the month.</Quiet>
        ) : (
          <SetRows>
            <SetRow $head>
              <Text>Driver</Text>
              <Text>Now</Text>
              <Text>New salary for a month</Text>
            </SetRow>
            {monthly.map((d) => (
              <SetRow key={d.driver_id}>
                <TwoLine strong top={d.name} sub={d.place} />
                <Quiet>{d.monthly_salary == null ? "Not set" : formatCurrency(d.monthly_salary)}</Quiet>
                <Box>
                  <MoneyInput
                    aria-label={`Salary of ${d.name}`}
                    aria-invalid={refused[d.driver_id] ? true : undefined}
                    min={0}
                    placeholder="0"
                    disabled={saving}
                    value={amountFor(d)}
                    onValueChange={(value) => setOwn((prev) => ({ ...prev, [d.driver_id]: value }))}
                  />
                  {refused[d.driver_id] && <EntryNote role="alert">{refused[d.driver_id]}</EntryNote>}
                </Box>
              </SetRow>
            ))}
          </SetRows>
        )}
        {failed > 0 && (
          <Alert tone="danger" scrollIntoView>
            {failed === 1 ? "1 salary was not saved." : `${failed} salaries were not saved.`} The reason is beside each.
          </Alert>
        )}
      </FieldStack>
    </Modal>
  );
}
