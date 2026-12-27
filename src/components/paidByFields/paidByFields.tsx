"use client";

import { FieldRow } from "@/components/desktopParts";
import { LookupSelect } from "@/components/lookupSelect";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";

export interface PaidByValue {
  method: string;
  reference: string;
}

/** "Paid by" and "Reference", side by side: the same two fields on every desktop money form. */
export function PaidByFields({ idPrefix, label = "Paid by", value, onChange, disabled }: { idPrefix: string; label?: string; value: PaidByValue; onChange: (value: PaidByValue) => void; disabled?: boolean }) {
  return (
    <FieldRow>
      <FormField label={label} optional htmlFor={`${idPrefix}-method`}>
        <LookupSelect
          id={`${idPrefix}-method`}
          category="payment_method"
          addLabel="payment method"
          placeholder="Choose"
          clearable
          value={value.method}
          onValueChange={(method) => onChange({ ...value, method })}
          disabled={disabled}
        />
      </FormField>
      <FormField label="Reference" optional>
        {(control) => (
          <Input {...control} disabled={disabled} placeholder="UTR or cheque number" maxLength={100} value={value.reference} onChange={(e) => onChange({ ...value, reference: e.target.value })} />
        )}
      </FormField>
    </FieldRow>
  );
}
