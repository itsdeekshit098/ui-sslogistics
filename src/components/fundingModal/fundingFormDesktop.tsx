"use client";

import { useState } from "react";
import { FieldRow, FieldStack } from "@/components/desktopParts";
import type { Entity } from "@/components/entitiesPage/entitiesPage.types";
import { EntityModal } from "@/components/entityModal";
import { monthInterest } from "@/components/fundingDetailPage/fundingForms.utils";
import { LenderModal } from "@/components/lenderModal";
import { Quiet } from "@/components/loansPage/loansDesktop.styled";
import { LOAN_NOTES_MAX_LENGTH, ROI_BASES, type FundingDirection, type Lender } from "@/components/loansPage/loansPage.types";
import { useFormSave } from "@/hooks/useFormSave";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { callApi } from "@/lib/callApi";
import { todayInIndia } from "@/lib/dateOnly";
import { formatCurrency } from "@/lib/format";
import { entitiesList, lendersList } from "@/store/lists";
import { Combobox, ComboboxFooterAction } from "@ui/components/combobox";
import { DatePicker } from "@ui/components/datePicker";
import { FormField } from "@ui/components/formField";
import { Modal } from "@ui/components/modal";
import { MoneyInput } from "@ui/components/moneyInput";
import { NumberInput } from "@ui/components/numberInput";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Textarea } from "@ui/components/textarea";
import { PlusIcon } from "@ui/icons";
import { FormNotice } from "@ui/patterns/formNotice";
import { FigureBox } from "@ui/patterns/recordParts";

/** Money borrowed from a person, or lent to one, from 768px. */
export function FundingFormDesktop({ direction, onClose, onSuccess }: { direction: FundingDirection; onClose: () => void; onSuccess: () => void }) {
  const lent = direction === "LENT";
  const today = todayInIndia();
  const lenders = useStoredList(lendersList, { filter: (l) => l.lender_kind === "PRIVATE" });
  const entities = useStoredList(entitiesList);
  const [who, setWho] = useState("");
  const [inName, setInName] = useState("");
  const [amount, setAmount] = useState<number | null>(null);
  const [date, setDate] = useState<string | null>(today);
  const [mode, setMode] = useState("PERCENT");
  const [rate, setRate] = useState<number | null>(null);
  const [basis, setBasis] = useState("MONTHLY");
  const [fixed, setFixed] = useState<number | null>(null);
  const [day, setDay] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [adding, setAdding] = useState<"lender" | "who" | "inName" | null>(null);
  const [tried, setTried] = useState(false);
  const { saving, error, run } = useFormSave(onSuccess, onClose);

  const percent = mode === "PERCENT";
  const month = percent ? (amount ? monthInterest(amount, rate, basis) : null) : fixed;
  const all = {
    who: who ? undefined : lent ? "Choose who borrowed it" : "Choose who lent it",
    amount: amount && amount > 0 ? undefined : "Enter an amount greater than zero",
    date: date ? undefined : "Choose the date",
    interest: (percent ? rate : fixed) == null ? "Enter the interest" : undefined,
    day: day != null && (day < 1 || day > 31) ? "Use a day from 1 to 31" : undefined,
  };
  const problems = tried ? all : { ...all, who: undefined, amount: undefined, date: undefined, interest: undefined };
  const count = Object.values(all).filter(Boolean).length;

  const save = () => {
    setTried(true);
    if (count > 0) return;
    void run(async () => {
      const result = await callApi("/api/fundings", {
        method: "POST",
        body: {
          direction,
          funder_id: lent ? null : Number(who),
          counterparty_entity_id: lent ? Number(who) : null,
          borrower_entity_id: inName ? Number(inName) : null,
          amount,
          interest_mode: mode,
          roi: percent ? rate : null,
          roi_basis: percent ? basis : null,
          fixed_interest_amount: percent ? null : fixed,
          interest_due_day: day,
          start_date: date,
          notes: notes.trim() || null,
        },
        fallbackError: "Failed to save funding",
      });
      return result.ok ? null : result.error;
    }, lent ? "Money lent saved" : "Private loan saved");
  };

  const entityPicker = (id: string, value: string, onChange: (v: string) => void, add: "who" | "inName", clearable: boolean, invalid = false) => (
    <Combobox<Entity>
      id={id}
      options={entities.list}
      value={value}
      onValueChange={onChange}
      getOptionLabel={(e) => e.name}
      getOptionValue={(e) => String(e.id)}
      getOptionDescription={(e) => (e.entity_kind === "FIRM" ? "Firm" : "Person")}
      placeholder={entities.loading ? "Loading…" : "Firm or person"}
      emptyMessage={listEmptyMessage(entities.error, "No firm or person matches.")}
      disabled={saving || entities.loading}
      invalid={invalid}
      clearable={clearable}
      footer={
        <ComboboxFooterAction onPointerDown={(e) => e.stopPropagation()} onClick={() => setAdding(add)}>
          <PlusIcon size={16} />
          Add a new firm or person
        </ComboboxFooterAction>
      }
    />
  );

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      busy={saving}
      width={640}
      title={lent ? "Lend money" : "Add a private loan"}
      description={lent ? "money you give to a person or a firm" : "money borrowed from a person"}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: saving ? "Saving…" : "Save", onClick: save, loading: saving, "data-testid": "funding-form-save" }}
    >
      <FieldStack data-testid="funding-form">
        <FieldRow>
          <FormField label={lent ? "Who borrowed it" : "Who lent it"} required htmlFor="funding-counterparty" error={problems.who}>
            {lent ? (
              entityPicker("funding-counterparty", who, setWho, "who", false, !!problems.who)
            ) : (
              <Combobox<Lender>
                id="funding-counterparty"
                options={lenders.list}
                value={who}
                onValueChange={setWho}
                getOptionLabel={(l) => l.name}
                getOptionValue={(l) => String(l.id)}
                getOptionDescription={(l) => l.phone ?? ""}
                placeholder={lenders.loading ? "Loading…" : "Choose a person"}
                emptyMessage={listEmptyMessage(lenders.error, "Nobody matches.")}
                disabled={saving || lenders.loading}
                invalid={!!problems.who}
                footer={
                  <ComboboxFooterAction onPointerDown={(e) => e.stopPropagation()} onClick={() => setAdding("lender")}>
                    <PlusIcon size={16} />
                    Add a new person
                  </ComboboxFooterAction>
                }
              />
            )}
          </FormField>
          <FormField label="In whose name" optional htmlFor="funding-borrower">
            {entityPicker("funding-borrower", inName, setInName, "inName", true)}
          </FormField>
        </FieldRow>
        <FieldRow>
          <FormField label="Amount" required error={problems.amount}>
            {(control) => <MoneyInput {...control} min={0} placeholder="0" disabled={saving} value={amount} onValueChange={setAmount} />}
          </FormField>
          <FormField label="Date" required error={problems.date}>
            {(control) => <DatePicker {...control} today={today} disabled={saving} value={date} onValueChange={setDate} />}
          </FormField>
        </FieldRow>
        <FormField label="How is the interest agreed?">
          <SegmentedControl
            fullWidth
            aria-label="How is the interest agreed?"
            idPrefix="funding-mode"
            disabled={saving}
            items={[
              { key: "PERCENT", label: "A percentage" },
              { key: "FIXED", label: "A fixed amount" },
            ]}
            value={mode}
            onValueChange={setMode}
          />
        </FormField>
        <FieldRow>
          {percent ? (
            <FormField label="Interest" required error={problems.interest} hint="% of what is left to repay">
              {(control) => <NumberInput {...control} min={0} maxDecimals={2} step={0.01} placeholder="1.5" disabled={saving} value={rate} onValueChange={setRate} />}
            </FormField>
          ) : (
            <FormField label="Interest" required error={problems.interest} hint="a month">
              {(control) => <MoneyInput {...control} min={0} placeholder="0" disabled={saving} value={fixed} onValueChange={setFixed} />}
            </FormField>
          )}
          <FormField label="Interest is due on" optional error={problems.day} hint="Day of the month">
            {(control) => <NumberInput {...control} placeholder="1 to 31" disabled={saving} value={day} onValueChange={setDay} />}
          </FormField>
        </FieldRow>
        {percent && (
          <FormField label="Charged">
            <SegmentedControl fullWidth aria-label="Charged" idPrefix="funding-basis" disabled={saving} items={ROI_BASES.map((b) => ({ key: b.value, label: b.label }))} value={basis} onValueChange={setBasis} />
          </FormField>
        )}
        <FigureBox lines={[{ label: "Interest for a month", value: month == null ? "–" : formatCurrency(month), total: true }]} />
        <Quiet>
          {percent
            ? "Interest is charged by the day on what is still left to repay. It is never charged on interest."
            : "The same amount each month until all of it is repaid. Part of a month is charged by the day."}
        </Quiet>
        <FormField label="Notes" optional>
          {(control) => <Textarea {...control} rows={2} maxLength={LOAN_NOTES_MAX_LENGTH} disabled={saving} value={notes} onChange={(e) => setNotes(e.target.value)} />}
        </FormField>
        <FormNotice problems={tried ? count : 0} error={error} onRetry={save} retrying={saving} />
      </FieldStack>
      <LenderModal nested isOpen={adding === "lender"} defaultKind="PRIVATE" onClose={() => setAdding(null)} onSuccess={(lender) => setWho(String(lender.id))} />
      <EntityModal nested isOpen={adding === "who" || adding === "inName"} onClose={() => setAdding(null)} onSuccess={(entity) => (adding === "inName" ? setInName : setWho)(String(entity.id))} />
    </Modal>
  );
}
