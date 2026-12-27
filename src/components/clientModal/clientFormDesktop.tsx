"use client";

import { useState } from "react";
import { BankAccountModal } from "@/components/bankAccountModal";
import { formatBankAccountLabel, type BankAccount } from "@/components/bankAccountsPage/bankAccountsPage.types";
import { CLIENT_NOTES_MAX_LENGTH, type PartyKind } from "@/components/clientsPage/clientsPage.types";
import { FieldRow, FieldStack } from "@/components/desktopParts";
import { EntityPicker } from "@/components/entityPicker";
import { LookupSelect } from "@/components/lookupSelect";
import { listEmptyMessage } from "@/hooks/useStoredList";
import { Combobox, ComboboxFooterAction } from "@ui/components/combobox";
import { DatePicker } from "@ui/components/datePicker";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Modal } from "@ui/components/modal";
import { MoneyInput } from "@ui/components/moneyInput";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Textarea } from "@ui/components/textarea";
import { PlusIcon } from "@ui/icons";
import { FormNotice } from "@ui/patterns/formNotice";
import { useClientForm } from "./clientModal.hooks";
import type { ClientModalProps } from "./clientModal.types";

/** The form's checks are shared with the phone; these are the same messages in this form's own words. */
const SAY: Record<string, string> = {
  "Company name is required": "Enter the name",
  "Select who this is": "Choose who this is",
  "Opening balance must be greater than zero": "Enter an amount greater than zero, or leave it empty",
};

/** Add or edit a client from 768px. */
export function ClientFormDesktop({ clientToEdit, onClose, onSuccess, nested }: Pick<ClientModalProps, "clientToEdit" | "onClose" | "onSuccess"> & { nested?: boolean }) {
  const f = useClientForm({ clientToEdit, onClose, onSuccess });
  const [addingAccount, setAddingAccount] = useState(false);
  const { loading, isEdit, isIndividual, fieldErrors, setFieldErrors } = f;
  const problems = Object.values(fieldErrors).filter(Boolean).length;
  const errorOf = (key: string) => (fieldErrors[key] ? (SAY[fieldErrors[key]] ?? fieldErrors[key]) : undefined);
  const clear = (key: string) => setFieldErrors((p) => ({ ...p, [key]: "" }));

  const type = (
    <FormField label="Client type" htmlFor="client-type">
      <LookupSelect id="client-type" category="client_type" addLabel="client type" placeholder="Choose" value={f.clientType} onValueChange={f.setClientType} disabled={loading} />
    </FormField>
  );

  return (
    <Modal
      open
      nested={nested}
      onOpenChange={(open) => !open && onClose()}
      busy={loading}
      width={600}
      title={isEdit ? `Edit ${clientToEdit?.name}` : "Add a client"}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: loading ? "Saving…" : isEdit ? "Save changes" : "Save client", onClick: f.handleSubmit, loading, "data-testid": "client-form-save" }}
    >
      <FieldStack data-testid="client-form">
        {!isEdit && (
          <FormField label="Who is it?" required>
            <SegmentedControl
              fullWidth
              aria-label="Who is it?"
              idPrefix="client-form-party-kind"
              disabled={loading}
              items={[
                { key: "COMPANY", label: "Company" },
                { key: "INDIVIDUAL", label: "Person" },
              ]}
              value={f.partyKind}
              onValueChange={(key) => f.setPartyKind(key as PartyKind)}
            />
          </FormField>
        )}
        {isIndividual ? (
          <FormField label="Person" required htmlFor="client-entity" error={errorOf("entityId")} hint="From your list of firms and people. Their name there is the client’s name.">
            <EntityPicker
              id="client-entity"
              value={f.entityId}
              onChange={(id) => {
                f.setEntityId(id);
                clear("entityId");
              }}
              disabled={loading}
              invalid={!!fieldErrors.entityId}
            />
          </FormField>
        ) : (
          <FormField label="Name" required error={errorOf("name")}>
            {(control) => (
              <Input
                {...control}
                autoFocus={!isEdit}
                disabled={loading}
                placeholder="Company or person"
                value={f.name}
                onChange={(e) => {
                  f.setName(e.target.value);
                  clear("name");
                }}
              />
            )}
          </FormField>
        )}
        <FieldRow>
          {type}
          <FormField label="Place">{(control) => <Input {...control} disabled={loading} placeholder="Hitech City" maxLength={150} value={f.location} onChange={(e) => f.setLocation(e.target.value)} />}</FormField>
        </FieldRow>
        <FieldRow $columns={isIndividual ? 1 : 2}>
          {!isIndividual && (
            <FormField label="GST number" optional>
              {(control) => <Input {...control} disabled={loading} placeholder="15 characters" maxLength={20} value={f.gstNumber} onChange={(e) => f.setGstNumber(e.target.value.toUpperCase())} />}
            </FormField>
          )}
          <FormField label="Address" optional>
            {(control) => <Input {...control} disabled={loading} maxLength={500} value={f.address} onChange={(e) => f.setAddress(e.target.value)} />}
          </FormField>
        </FieldRow>
        <FormField label="They pay into" optional htmlFor="client-receiving-account">
          <Combobox<BankAccount>
            id="client-receiving-account"
            options={f.bankAccounts}
            value={f.receivingAccountId}
            onValueChange={f.setReceivingAccountId}
            getOptionLabel={(a) => formatBankAccountLabel(a, a.entities?.name)}
            getOptionValue={(a) => String(a.id)}
            getOptionDescription={(a) => [a.ifsc, a.branch].filter(Boolean).join(" · ")}
            placeholder={f.bankAccountsLoading ? "Loading…" : "Choose your account"}
            emptyMessage={listEmptyMessage(f.bankAccountsFailed, "No account matches.")}
            disabled={loading || f.bankAccountsLoading}
            clearable
            footer={
              <ComboboxFooterAction onPointerDown={(e) => e.stopPropagation()} onClick={() => setAddingAccount(true)}>
                <PlusIcon size={16} />
                Add a new account
              </ComboboxFooterAction>
            }
          />
        </FormField>
        {isEdit ? (
          <FormField label="Is this client active?" hint={f.isActive ? undefined : "The statement stays, but no bill or payment can be added until the client is active again."}>
            <SegmentedControl
              fullWidth
              aria-label="Is this client active?"
              idPrefix="client-active"
              disabled={loading}
              items={[
                { key: "yes", label: "Active" },
                { key: "no", label: "Not active" },
              ]}
              value={f.isActive ? "yes" : "no"}
              onValueChange={(key) => f.setIsActive(key === "yes")}
            />
          </FormField>
        ) : (
          <FieldRow $columns={f.openingBalance == null ? 1 : 2}>
            <FormField label="What they already owe" optional error={errorOf("openingBalance")} hint="From before you started using the app">
              {(control) => (
                <MoneyInput
                  {...control}
                  disabled={loading}
                  min={0}
                  placeholder="0"
                  value={f.openingBalance}
                  onValueChange={(v) => {
                    f.setOpeningBalance(v);
                    clear("openingBalance");
                  }}
                />
              )}
            </FormField>
            {f.openingBalance != null && (
              <FormField label="Owed since">
                {(control) => <DatePicker {...control} today={f.today} max={f.today} disabled={loading} value={f.openingDate} onValueChange={f.setOpeningDate} />}
              </FormField>
            )}
          </FieldRow>
        )}
        <FormField label="Notes" optional error={errorOf("notes")}>
          {(control) => <Textarea {...control} rows={2} disabled={loading} maxLength={CLIENT_NOTES_MAX_LENGTH} value={f.notes} onChange={(e) => f.setNotes(e.target.value)} />}
        </FormField>
        <FormNotice problems={problems} error={f.submitError} onRetry={f.handleSubmit} retrying={loading} />
      </FieldStack>
      <BankAccountModal nested isOpen={addingAccount} onClose={() => setAddingAccount(false)} onSuccess={(account) => f.setReceivingAccountId(String(account.id))} />
    </Modal>
  );
}
