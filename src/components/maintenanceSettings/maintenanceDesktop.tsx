"use client";

import { useState } from "react";
import { FieldStack } from "@/components/desktopParts";
import { SettingRow } from "@/components/settingRow";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { FormField } from "@ui/components/formField";
import { Modal } from "@ui/components/modal";
import { Paragraph } from "@ui/components/text";
import { Textarea } from "@ui/components/textarea";
import { FormNotice } from "@ui/patterns/formNotice";
import { DangerButton } from "@/components/salariesPage/salariesDesktop.styled";

export interface MaintenanceDesktopProps {
  loading: boolean;
  /** Could not be loaded. */
  loadError: string | null;
  onRetry: () => void;
  isOn: boolean;
  /** The message people see now. */
  shownMessage: string | null;
  message: string;
  onMessage: (text: string) => void;
  saving: boolean;
  /** The last change was refused. */
  error: string | null;
  /** Answers whether it was saved. */
  onToggle: (on: boolean) => Promise<boolean>;
}

/** Maintenance mode on the wide Settings page: one row, and a pop-up that asks before it stops everyone. */
export function MaintenanceDesktop(p: MaintenanceDesktopProps) {
  const [asking, setAsking] = useState(false);
  return (
    <SettingRow
      data-testid="maintenance-settings-card"
      title="Maintenance mode"
      text={p.isOn ? `Only admins can use the website and the app. ${p.shownMessage ? `Others see “${p.shownMessage}”` : ""}`.trim() : "Stops everyone except admins from using the website and the app."}
      loading={p.loading}
      loadError={p.loadError}
      onRetry={p.onRetry}
      error={asking ? null : p.error}
      status={<Badge data-testid="maintenance-status-banner" variant={p.isOn ? "destructive-subtle" : "success-subtle"}>{p.isOn ? "On" : "Off"}</Badge>}
      action={
        p.isOn ? (
          <Button onClick={() => void p.onToggle(false)} loading={p.saving} data-testid="maintenance-toggle-off">
            Turn off
          </Button>
        ) : (
          <DangerButton variant="outline" onClick={() => setAsking(true)} data-testid="maintenance-turn-on">
            Turn on
          </DangerButton>
        )
      }
    >
      {asking && (
        <Modal
          open
          onOpenChange={(open) => !open && setAsking(false)}
          width={520}
          busy={p.saving}
          title="Stop everyone from using the app?"
          secondaryAction={{ label: "Keep the app on" }}
          primaryAction={{
            label: "Turn on maintenance",
            variant: "destructive",
            loading: p.saving,
            onClick: () => void p.onToggle(true).then((done) => done && setAsking(false)),
            "data-testid": "maintenance-toggle-on",
          }}
        >
          <FieldStack>
            <Paragraph>Everyone except admins will see “We’ll be right back” on the website and the app, straight away. Anything they have not saved is lost.</Paragraph>
            <FormField label="Message they will see" optional htmlFor="maintenance-message">
              {(control) => <Textarea {...control} rows={2} placeholder="We’re doing planned work. Please check back shortly." value={p.message} onChange={(e) => p.onMessage(e.target.value)} disabled={p.saving} />}
            </FormField>
            <FormNotice error={p.error} />
          </FieldStack>
        </Modal>
      )}
    </SettingRow>
  );
}
