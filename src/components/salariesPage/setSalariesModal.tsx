"use client";

import { useState } from "react";
import { callApi } from "@/lib/callApi";
import { formatMonth } from "@/lib/format";
import { useOptionalToast } from "@ui/components/toast";
import { Alert } from "@ui/components/alert";
import { FormField } from "@ui/components/formField";
import { MoneyInput } from "@ui/components/moneyInput";
import { Modal, ModalBody, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@ui/components/modal";
import type { SalaryRow, SetSalaryPayload } from "./salariesPage.types";
import { Content, Failure, Name, Row, Rows } from "./setSalariesModal.styled";

export interface SetSalariesModalProps {
  /** Drivers with no monthly salary yet. */
  drivers: SalaryRow[];
  /** YYYY-MM — the salaries start from this month. */
  month: string;
  onClose: () => void;
  /** Called when at least one salary was saved, so the sheet can reload. */
  onSaved: () => void;
}

/**
 * Sets a first monthly salary for many drivers at once. Each is saved through
 * the same route as a single one, so its checks apply driver by driver; any
 * that are refused stay listed with the reason.
 */
export function SetSalariesModal({ drivers, month, onClose, onSaved }: SetSalariesModalProps) {
  const { toast } = useOptionalToast();
  const [everyone, setEveryone] = useState<number | null>(null);
  const [own, setOwn] = useState<Record<number, number | null>>({});
  const [done, setDone] = useState<ReadonlySet<number>>(new Set());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failures, setFailures] = useState<Record<number, string>>({});

  const waiting = drivers.filter((d) => !done.has(d.driver_id));
  // A driver's own box wins over the "everyone" figure.
  const amountFor = (id: number) => (own[id] !== undefined ? own[id] : everyone);
  const ready = waiting.filter((d) => (amountFor(d.driver_id) ?? 0) > 0);

  const save = async () => {
    if (ready.length === 0) {
      setError("Enter a salary for at least one driver");
      return;
    }
    setSaving(true);
    setError(null);
    const saved = new Set(done);
    const refused: Record<number, string> = {};
    for (const driver of ready) {
      const payload: SetSalaryPayload = {
        monthly_salary: amountFor(driver.driver_id) as number,
        effective_month: month,
      };
      const result = await callApi(`/api/driver-salaries/${driver.driver_id}/rates`, {
        method: "POST",
        body: payload,
        fallbackError: "Failed to save",
      });
      if (result.ok) saved.add(driver.driver_id);
      else refused[driver.driver_id] = result.error;
    }
    const count = saved.size - done.size;
    setDone(saved);
    setFailures(refused);
    setSaving(false);
    if (count > 0) {
      toast({ title: `${count} ${count === 1 ? "salary" : "salaries"} saved`, tone: "success" });
      onSaved();
    }
    const failed = Object.keys(refused).length;
    if (failed === 0) onClose();
    else setError(`${failed} could not be saved. The reason is shown beside each.`);
  };

  return (
    <Modal open onOpenChange={(open) => !open && onClose()}>
      <Content>
        <ModalHeader>
          <ModalTitle>Set monthly salaries</ModalTitle>
          <ModalDescription>
            These start from {formatMonth(month)}. Leave a driver blank to skip them.
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <FormField label="Same salary for everyone below (₹)">
            {(control) => (
              <MoneyInput {...control} min={0} disabled={saving} value={everyone} onValueChange={setEveryone} />
            )}
          </FormField>
          <Rows>
            {waiting.map((d) => (
              <Row key={d.driver_id}>
                <Name>{d.name}</Name>
                <MoneyInput
                  aria-label={`Salary for ${d.name}`}
                  aria-invalid={failures[d.driver_id] ? true : undefined}
                  min={0}
                  disabled={saving}
                  value={amountFor(d.driver_id)}
                  onValueChange={(value) => setOwn((prev) => ({ ...prev, [d.driver_id]: value }))}
                />
                {failures[d.driver_id] && <Failure>{failures[d.driver_id]}</Failure>}
              </Row>
            ))}
          </Rows>
          {error && (
            <Alert tone="danger" scrollIntoView>
              {error}
            </Alert>
          )}
        </ModalBody>
        <ModalFooter
          secondaryAction={{ label: "Cancel" }}
          primaryAction={{
            label: ready.length > 0 ? `Save ${ready.length}` : "Save",
            onClick: () => void save(),
            loading: saving,
          }}
        />
      </Content>
    </Modal>
  );
}
