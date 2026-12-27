"use client";

import { BANK_ACCOUNT_NOTES_MAX_LENGTH, type AccountType } from "@/components/bankAccountsPage/bankAccountsPage.types";
import { FieldRow, FieldStack } from "@/components/desktopParts";
import { EntityPicker } from "@/components/entityPicker";
import { LookupSelect } from "@/components/lookupSelect";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Modal } from "@ui/components/modal";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Textarea } from "@ui/components/textarea";
import { FormNotice } from "@ui/patterns/formNotice";
import { useBankAccountForm } from "./bankAccountModal.hooks";
import type { BankAccountModalProps } from "./bankAccountModal.types";

/** The form's checks are shared with the phone; these are the same messages in this form's own words. */
const SAY: Record<string, string> = {
  "Holder is required": "Choose the account holder",
  "Bank is required": "Choose the bank",
  "Enter a valid account number (6-20 digits)": "Enter 6 to 20 digits",
  "Enter a valid IFSC code": "An IFSC has 11 characters, like HDFC0001234",
};

/** Add or edit one of our own bank accounts from 768px. */
export function BankAccountFormDesktop({ accountToEdit, onClose, onSuccess, nested }: Pick<BankAccountModalProps, "accountToEdit" | "onClose" | "onSuccess" | "nested">) {
  const f = useBankAccountForm({ accountToEdit, onClose, onSuccess });
  const { form, setField, fieldErrors, loading, isEdit } = f;
  const problems = Object.values(fieldErrors).filter(Boolean).length;
  const errorOf = (key: string) => (fieldErrors[key] ? (SAY[fieldErrors[key]] ?? fieldErrors[key]) : undefined);
  return (
    <Modal
      open
      nested={nested}
      onOpenChange={(open) => !open && onClose()}
      busy={loading}
      width={560}
      title={isEdit ? "Edit account" : "Add a bank account"}
      description="Your own account, the one EMIs are taken from"
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: loading ? "Saving…" : isEdit ? "Save changes" : "Save account", onClick: f.handleSubmit, loading, "data-testid": "bank-account-form-save" }}
    >
      <FieldStack data-testid="bank-account-form">
        <FieldRow>
          <FormField label="Account holder" required htmlFor="bank-account-holder" error={errorOf("holderEntityId")}>
            <EntityPicker id="bank-account-holder" value={form.holderEntityId} onChange={(id) => setField("holderEntityId", id)} disabled={loading} invalid={!!fieldErrors.holderEntityId} />
          </FormField>
          <FormField label="Bank" required htmlFor="bank-account-bank" error={errorOf("bankName")}>
            <LookupSelect id="bank-account-bank" category="bank_name" addLabel="bank" placeholder="Choose a bank" value={form.bankName} onValueChange={(v) => setField("bankName", v)} disabled={loading} invalid={!!fieldErrors.bankName} />
          </FormField>
        </FieldRow>
        <FormField label="Account type">
          <SegmentedControl
            fullWidth
            aria-label="Account type"
            idPrefix="bank-account-type"
            disabled={loading}
            items={[
              { key: "CURRENT", label: "Current" },
              { key: "SAVINGS", label: "Savings" },
              { key: "OD", label: "Overdraft" },
              { key: "CC", label: "Cash credit" },
            ]}
            value={form.accountType}
            onValueChange={(type) => setField("accountType", type as AccountType)}
          />
        </FormField>
        <FieldRow>
          <FormField label="Account number" required error={errorOf("accountNumber")}>
            {(control) => <Input {...control} inputMode="numeric" disabled={loading} value={form.accountNumber} onChange={(e) => setField("accountNumber", e.target.value)} />}
          </FormField>
          <FormField label="IFSC" error={errorOf("ifsc")}>
            {(control) => <Input {...control} disabled={loading} placeholder="HDFC0001234" value={form.ifsc} onChange={(e) => setField("ifsc", e.target.value.toUpperCase())} />}
          </FormField>
        </FieldRow>
        <FieldRow>
          <FormField label="Branch" optional>
            {(control) => <Input {...control} disabled={loading} maxLength={100} value={form.branch} onChange={(e) => setField("branch", e.target.value)} />}
          </FormField>
          <FormField label="Short name" optional>
            {(control) => <Input {...control} disabled={loading} maxLength={100} placeholder="Salary account" value={form.nickname} onChange={(e) => setField("nickname", e.target.value)} />}
          </FormField>
        </FieldRow>
        <FormField label="Notes" optional>
          {(control) => <Textarea {...control} rows={2} disabled={loading} maxLength={BANK_ACCOUNT_NOTES_MAX_LENGTH} value={form.notes} onChange={(e) => setField("notes", e.target.value)} />}
        </FormField>
        <FormNotice problems={problems} error={f.submitError} onRetry={f.handleSubmit} retrying={loading} />
      </FieldStack>
    </Modal>
  );
}
