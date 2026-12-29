"use client";

import { useState } from "react";
import type { AlertSettings } from "@/lib/alertSettings";
import { Alert } from "@ui/components/alert";
import { Switch } from "@ui/components/switch";
import { SectionCard } from "@ui/mobile/sectionCard";
import { ErrorState } from "@ui/patterns/errorState";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { useLoadData } from "@/hooks/useLoadData";
import { callApi } from "@/lib/callApi";
import { usePushSwitch } from "@/components/pushNotifications";
import type { PushState } from "@/lib/phonePush";
import { AlwaysOn, Choice, Page } from "./alertSettingsPage.styled";

const URL = "/api/notifications/settings";

const ON_THIS_PHONE: Record<PushState, string> = {
  on: "Also when the website is closed",
  off: "Also when the website is closed",
  blocked: "Blocked. Allow notifications for SS Logistics in the phone’s settings, then come back",
  unavailable: "Not possible here. On an iPhone, add SS Logistics to the home screen and open it from there",
};

/**
 * What this person is told about on their phone. The first switch is this
 * phone's own; the others are the person's, on every phone they use. Late
 * things can't be turned off, and nothing here hides a row from the
 * Notifications page.
 */
export function AlertSettingsPage() {
  const { data, error, loading, reload, updateData } = useLoadData<AlertSettings>(URL, { fallbackError: "Couldn’t load your alert settings." });
  const push = usePushSwitch();
  const [saving, setSaving] = useState<keyof AlertSettings | null>(null);
  const [failed, setFailed] = useState("");

  if (!data) return error && !loading ? <ErrorState title="Couldn’t load your alert settings" description={error} onRetry={reload} /> : <PageSkeleton variant="phone" />;

  const save = async (key: keyof AlertSettings, on: boolean) => {
    setSaving(key);
    setFailed("");
    updateData((now) => now && { ...now, [key]: on });
    const result = await callApi<AlertSettings>(URL, { method: "PUT", body: { [key]: on }, fallbackError: "That was not saved. Try again." });
    if (!result.ok) {
      updateData((now) => now && { ...now, [key]: !on });
      setFailed(result.error);
    }
    setSaving(null);
  };

  const choice = (key: keyof AlertSettings, title: string, line: string) => (
    <Choice
      title={title}
      lines={[line]}
      actions={
        <Switch checked={data[key]} disabled={saving !== null} aria-busy={saving === key} aria-label={title} onCheckedChange={(on) => void save(key, on)} data-testid={`alert-${key}`} />
      }
    />
  );

  return (
    <Page data-testid="alert-settings-page">
      {(failed || push.error) && <Alert tone="danger">{failed || push.error}</Alert>}
      <SectionCard variant="list">
        <Choice
          title="Alerts"
          lines={[ON_THIS_PHONE[push.state]]}
          actions={
            <Switch
              checked={push.state === "on"}
              disabled={push.busy || push.state === "blocked" || push.state === "unavailable"}
              aria-busy={push.busy}
              aria-label="Alerts"
              onCheckedChange={() => void push.toggle()}
              data-testid="alert-push"
            />
          }
        />
      </SectionCard>
      <SectionCard title="Tell me about" variant="list">
        <Choice title="Anything late" lines={["EMI not paid, paper ended"]} actions={<AlwaysOn>Always on</AlwaysOn>} />
        {choice("coming_up", "Coming up", "EMIs, papers, trips, at 8:30 am")}
        {choice("others", "What others did", "Diesel and vehicle changes")}
      </SectionCard>
      <SectionCard title="When the phone is locked" variant="list">
        {choice("show_amounts", "Show amounts", "Off: “An EMI is 1 day late”")}
      </SectionCard>
    </Page>
  );
}
