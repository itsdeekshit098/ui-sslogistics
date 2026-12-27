"use client";

import { useState } from "react";
import { FieldStack } from "@/components/desktopParts";
import { SettingRow } from "@/components/settingRow";
import { Alert } from "@ui/components/alert";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { FormField } from "@ui/components/formField";
import { Modal } from "@ui/components/modal";
import { NumberInput } from "@ui/components/numberInput";
import { Textarea } from "@ui/components/textarea";
import { FormNotice } from "@ui/patterns/formNotice";

export interface AppVersionDesktopProps {
  loading: boolean;
  loadError: string | null;
  onRetry: () => void;
  /** The lowest version allowed now; null for no limit. */
  lowest: number | null;
  shownMessage: string | null;
  saving: boolean;
  error: string | null;
  /** Answers whether it was saved. */
  onSave: (lowest: number | null, message: string) => Promise<boolean>;
}

/** The lowest Android version on the wide Settings page: one row and a pop-up. */
export function AppVersionDesktop(p: AppVersionDesktopProps) {
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const start = () => {
    setVersion(p.lowest);
    setMessage(p.shownMessage ?? "");
    setOpen(true);
  };
  return (
    <SettingRow
      data-testid="app-version-settings-card"
      title="Lowest app version allowed"
      text="People on an older app must update before they can go on."
      loading={p.loading}
      loadError={p.loadError}
      onRetry={p.onRetry}
      error={open ? null : p.error}
      status={
        <Badge data-testid="app-version-status-banner" variant={p.lowest ? "warning-subtle" : "neutral-subtle"}>
          {p.lowest ? `Version ${p.lowest}` : "No limit"}
        </Badge>
      }
      action={
        <Button variant="outline" onClick={start} data-testid="app-version-open">
          {p.lowest ? "Change" : "Set a version"}
        </Button>
      }
    >
      {open && (
        <Modal
          open
          onOpenChange={(next) => !next && setOpen(false)}
          width={500}
          busy={p.saving}
          title="Lowest app version allowed"
          description="Anyone on an older Android app must update before going on."
          secondaryAction={{ label: "Cancel" }}
          primaryAction={{ label: "Save", loading: p.saving, onClick: () => void p.onSave(version, message.trim()).then((done) => done && setOpen(false)), "data-testid": "app-version-save" }}
        >
          <FieldStack>
            <FormField label="Lowest Android version" optional htmlFor="min-version-code" hint="Leave it empty for no limit.">
              {(control) => <NumberInput {...control} min={1} value={version} onValueChange={setVersion} disabled={p.saving} />}
            </FormField>
            <FormField label="Message they will see" optional htmlFor="app-version-message">
              {(control) => <Textarea {...control} rows={2} placeholder="A new version is available. Please update to continue." value={message} onChange={(e) => setMessage(e.target.value)} disabled={p.saving} />}
            </FormField>
            <Alert tone="warning">Set this only after the new app is in the store. Otherwise people are stuck with nothing to update to.</Alert>
            <FormNotice error={p.error} />
          </FieldStack>
        </Modal>
      )}
    </SettingRow>
  );
}
