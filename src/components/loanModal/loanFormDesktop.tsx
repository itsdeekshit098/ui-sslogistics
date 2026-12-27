"use client";

import { useState } from "react";
import { MANDATE_TYPES, formatBankAccountLabel, type BankAccount, type MandateType } from "@/components/bankAccountsPage/bankAccountsPage.types";
import { BankAccountModal } from "@/components/bankAccountModal";
import { FieldRow, FieldStack } from "@/components/desktopParts";
import type { Entity } from "@/components/entitiesPage/entitiesPage.types";
import { EntityModal } from "@/components/entityModal";
import { LenderModal } from "@/components/lenderModal";
import { LOAN_NOTES_MAX_LENGTH, type Lender, type LinkedVehicle, type Loan } from "@/components/loansPage/loansPage.types";
import { LookupSelect } from "@/components/lookupSelect";
import { listEmptyMessage } from "@/hooks/useStoredList";
import { useVehicleLabel } from "@/hooks/useVehicleLabel";
import { useVehicleEmptyMessage } from "@/hooks/useVehicles";
import { todayInIndia } from "@/lib/dateOnly";
import { formatCurrency } from "@/lib/format";
import { vehicleKeywords } from "@/lib/vehicleLabel";
import { Alert } from "@ui/components/alert";
import { Combobox, ComboboxFooterAction } from "@ui/components/combobox";
import { DatePicker } from "@ui/components/datePicker";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Modal } from "@ui/components/modal";
import { MoneyInput } from "@ui/components/moneyInput";
import { NumberInput } from "@ui/components/numberInput";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui/components/select";
import { Textarea } from "@ui/components/textarea";
import { ChevronDownIcon, ChevronRightIcon, PlusIcon } from "@ui/icons";
import { FormNotice } from "@ui/patterns/formNotice";
import { FigureLines } from "@ui/patterns/recordParts";
import { useLoanForm } from "./loanModal.hooks";
import { loanSums, moreDetailsOpen } from "./loanModal.utils";
import { MoreButton, Side, SideNote, SideTitle, TwoSides } from "./loanFormDesktop.styled";

/** The form's checks are shared with the phone; these are the same messages in this form's own words. */
const SAY: Record<string, string> = {
  "Loan type is required": "Choose the loan type",
  "Borrower is required": "Choose whose name it is in",
  "Enter the principal amount": "Enter the loan amount",
  "Start date is required": "Choose the date the loan was given",
  "First EMI date is required": "Choose the first EMI date",
  "First EMI cannot be before the start date": "The first EMI cannot be before the loan was given",
  "Enter the EMI amount": "Enter the EMI",
  "EMI day must be between 1 and 31": "Use a day from 1 to 31",
  "Enter the number of installments": "Enter the number of EMIs",
};
const say = (message: string | undefined) => (message ? (SAY[message] ?? message) : undefined);

/** Add or edit a bank loan from 768px: the fields, with what they add up to beside them. */
export function LoanFormDesktop({ loanToEdit, onClose, onSuccess }: { loanToEdit?: Loan | null; onClose: () => void; onSuccess: () => void }) {
  const f = useLoanForm({ loanToEdit, onClose, onSuccess });
  const { form, setField, fieldErrors, loading, isEdit } = f;
  const labelVehicle = useVehicleLabel();
  const vehicleEmptyMessage = useVehicleEmptyMessage();
  const [more, setMore] = useState(() => moreDetailsOpen(loanToEdit));
  const [adding, setAdding] = useState<"entity" | "lender" | "account" | null>(null);
  const today = todayInIndia();
  const sums = loanSums(form.principalAmount, form.emiAmount, form.totalInstallments);
  const problems = Object.values(fieldErrors).filter(Boolean).length;
  const addNew = (what: "entity" | "lender" | "account", words: string) => (
    <ComboboxFooterAction onPointerDown={(e) => e.stopPropagation()} onClick={() => setAdding(what)}>
      <PlusIcon size={16} />
      {words}
    </ComboboxFooterAction>
  );

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      busy={loading}
      width={940}
      title={isEdit ? "Edit loan" : "Add a loan"}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: loading ? "Saving…" : isEdit ? "Save changes" : "Save loan", onClick: f.handleSubmit, loading, "data-testid": "loan-form-save" }}
    >
      <FieldStack data-testid="loan-form">
        <TwoSides>
          <FieldStack>
            <SideTitle level={3}>The loan</SideTitle>
            <FieldRow>
              <FormField label="Loan type" required htmlFor="loan-type" error={say(fieldErrors.loanType)}>
                <LookupSelect id="loan-type" category="loan_type" addLabel="loan type" placeholder="Choose" value={form.loanType} onValueChange={(v) => setField("loanType", v)} disabled={loading} invalid={!!(fieldErrors.loanType)} />
              </FormField>
              <FormField label="Bank or company" htmlFor="loan-lender">
                <Combobox<Lender>
                  id="loan-lender"
                  options={f.lenderList.list}
                  value={form.lenderId}
                  onValueChange={(v) => setField("lenderId", v)}
                  getOptionLabel={(l) => l.name}
                  getOptionValue={(l) => String(l.id)}
                  placeholder={f.optionsLoading ? "Loading…" : "Choose a lender"}
                  emptyMessage={listEmptyMessage(f.lenderList.error, "No lender matches.")}
                  disabled={loading || f.optionsLoading}
                  clearable
                  footer={addNew("lender", "Add a new lender")}
                />
              </FormField>
            </FieldRow>
            <FieldRow>
              <FormField label="In whose name" required htmlFor="loan-borrower" error={say(fieldErrors.borrowerEntityId)}>
                <Combobox<Entity>
                  id="loan-borrower"
                  options={f.entityList.list}
                  value={form.borrowerEntityId}
                  onValueChange={(v) => setField("borrowerEntityId", v)}
                  getOptionLabel={(e) => e.name}
                  getOptionValue={(e) => String(e.id)}
                  getOptionDescription={(e) => (e.entity_kind === "FIRM" ? "Firm" : "Person")}
                  placeholder={f.optionsLoading ? "Loading…" : "Firm or person"}
                  emptyMessage={listEmptyMessage(f.entityList.error, "No firm or person matches.")}
                  disabled={loading || f.optionsLoading}
                  invalid={!!(fieldErrors.borrowerEntityId)}
                  footer={addNew("entity", "Add a new firm or person")}
                />
              </FormField>
              <FormField label="Vehicle" htmlFor="loan-vehicle">
                <Combobox<LinkedVehicle>
                  id="loan-vehicle"
                  options={f.vehicles}
                  value={form.vehicleId}
                  onValueChange={(v) => setField("vehicleId", v)}
                  getOptionLabel={labelVehicle}
                  getOptionKeywords={vehicleKeywords}
                  getOptionValue={(v) => String(v.id)}
                  getOptionDescription={(v) => [v.company, v.model].filter(Boolean).join(" ")}
                  placeholder={f.vehiclesLoading ? "Loading…" : "Not on a vehicle"}
                  emptyMessage={vehicleEmptyMessage}
                  disabled={loading || f.vehiclesLoading}
                  clearable
                />
              </FormField>
            </FieldRow>

            <SideTitle level={3}>Money and EMIs</SideTitle>
            <FieldRow $columns={3}>
              <FormField label="Loan amount" required error={say(fieldErrors.principalAmount)}>
                {(control) => <MoneyInput {...control} disabled={loading} min={0} placeholder="0" value={form.principalAmount} onValueChange={(v) => setField("principalAmount", v)} />}
              </FormField>
              <FormField label="EMI" required error={say(fieldErrors.emiAmount)}>
                {(control) => <MoneyInput {...control} disabled={loading} min={0} placeholder="0" value={form.emiAmount} onValueChange={(v) => setField("emiAmount", v)} />}
              </FormField>
              <FormField label="Number of EMIs" required error={say(fieldErrors.totalInstallments)}>
                {(control) => <NumberInput {...control} disabled={loading} placeholder="60" value={form.totalInstallments} onValueChange={(v) => setField("totalInstallments", v)} />}
              </FormField>
            </FieldRow>
            <FieldRow $columns={3}>
              <FormField label="Loan given on" required error={say(fieldErrors.startDate)}>
                {(control) => <DatePicker {...control} today={today} disabled={loading} value={form.startDate || null} onValueChange={(v) => setField("startDate", v ?? "")} />}
              </FormField>
              <FormField label="First EMI on" required error={say(fieldErrors.firstEmiDate)}>
                {(control) => <DatePicker {...control} today={today} disabled={loading} value={form.firstEmiDate || null} onValueChange={(v) => setField("firstEmiDate", v ?? "")} />}
              </FormField>
              <FormField label="EMI day" required error={say(fieldErrors.emiDayOfMonth)} hint="31 becomes the last day">
                {(control) => <NumberInput {...control} disabled={loading} placeholder="1 to 31" value={form.emiDayOfMonth} onValueChange={(v) => setField("emiDayOfMonth", v)} />}
              </FormField>
            </FieldRow>
            {sums.short && <Alert tone="warning">The EMIs add up to less than the loan. Check the amounts.</Alert>}

            <SideTitle level={3}>How it is paid</SideTitle>
            <FieldRow>
              <FormField label="Paid from" optional htmlFor="loan-debit-account">
                <Combobox<BankAccount>
                  id="loan-debit-account"
                  options={f.bankAccountList.list}
                  value={form.debitAccountId}
                  onValueChange={(v) => setField("debitAccountId", v)}
                  getOptionLabel={(a) => formatBankAccountLabel(a, a.entities?.name)}
                  getOptionValue={(a) => String(a.id)}
                  getOptionDescription={(a) => [a.ifsc, a.branch].filter(Boolean).join(" · ")}
                  placeholder={f.optionsLoading ? "Loading…" : "Choose a bank account"}
                  emptyMessage={listEmptyMessage(f.bankAccountList.error, "No bank account matches.")}
                  disabled={loading || f.optionsLoading}
                  clearable
                  footer={addNew("account", "Add a new bank account")}
                />
              </FormField>
              <FormField label="Auto debit" optional htmlFor="loan-mandate">
                <Select disabled={loading} value={form.mandateType || "__none"} onValueChange={(v) => setField("mandateType", v === "__none" ? "" : (v as MandateType))}>
                  <SelectTrigger id="loan-mandate">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none">None</SelectItem>
                    {MANDATE_TYPES.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </FieldRow>

            <MoreButton variant="link" aria-expanded={more} onClick={() => setMore(!more)} icon={more ? <ChevronDownIcon size={16} /> : <ChevronRightIcon size={16} />}>
              More details
            </MoreButton>
            {more && (
              <>
                <FieldRow $columns={3}>
                  <FormField label="Loan number" optional>
                    {(control) => <Input {...control} disabled={loading} value={form.loanNumber} onChange={(e) => setField("loanNumber", e.target.value)} />}
                  </FormField>
                  <FormField label="Interest rate" optional hint="% a year">
                    {(control) => <NumberInput {...control} disabled={loading} min={0} maxDecimals={2} step={0.01} value={form.interestRate} onValueChange={(v) => setField("interestRate", v)} />}
                  </FormField>
                  <FormField label="Processing fee" optional>
                    {(control) => <MoneyInput {...control} disabled={loading} min={0} placeholder="0" value={form.processingFee} onValueChange={(v) => setField("processingFee", v)} />}
                  </FormField>
                </FieldRow>
                <FieldRow>
                  <FormField label="Amount you received" optional hint="Only if it is less than the loan amount">
                    {(control) => <MoneyInput {...control} disabled={loading} min={0} placeholder="0" value={form.disbursedAmount} onValueChange={(v) => setField("disbursedAmount", v)} />}
                  </FormField>
                  <FormField label="Left to pay, as the bank says" optional hint="Used in place of the figure worked out from the EMIs">
                    {(control) => <MoneyInput {...control} disabled={loading} min={0} placeholder="0" value={form.outstandingOverride} onValueChange={(v) => setField("outstandingOverride", v)} />}
                  </FormField>
                </FieldRow>
                <FormField label="Other security" optional>
                  {(control) => <Input {...control} disabled={loading} placeholder="Land, gold, or a vehicle not in the list" value={form.collateralDescription} onChange={(e) => setField("collateralDescription", e.target.value)} />}
                </FormField>
                <FormField label="Notes" optional hint={`${form.notes.length}/${LOAN_NOTES_MAX_LENGTH}`}>
                  {(control) => <Textarea {...control} rows={3} disabled={loading} maxLength={LOAN_NOTES_MAX_LENGTH} value={form.notes} onChange={(e) => setField("notes", e.target.value)} />}
                </FormField>
              </>
            )}
          </FieldStack>
          <Side aria-label="This loan">
            <SideTitle level={3}>This loan</SideTitle>
            <FigureLines
              lines={[
                { label: "Total to pay", value: sums.total == null ? "–" : formatCurrency(sums.total) },
                { label: "Extra over the loan", value: sums.extra == null ? "–" : formatCurrency(sums.extra) },
              ]}
            />
            <SideNote>
              {isEdit
                ? "If you change the EMI, only the unpaid ones are made again. Paid EMIs stay as they are."
                : "Every EMI date is made for you, so you can tick each one as it is paid."}
            </SideNote>
          </Side>
        </TwoSides>
        <FormNotice problems={problems} error={f.submitError} onRetry={f.handleSubmit} retrying={loading} />
      </FieldStack>

      <EntityModal nested isOpen={adding === "entity"} onClose={() => setAdding(null)} onSuccess={(entity) => setField("borrowerEntityId", String(entity.id))} />
      <LenderModal nested isOpen={adding === "lender"} defaultKind="INSTITUTION" onClose={() => setAdding(null)} onSuccess={(lender) => setField("lenderId", String(lender.id))} />
      <BankAccountModal nested isOpen={adding === "account"} onClose={() => setAdding(null)} onSuccess={(account) => setField("debitAccountId", String(account.id))} />
    </Modal>
  );
}
