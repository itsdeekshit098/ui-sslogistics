"use client";

import { FormField } from "@ui/components/formField";
import { useCallback, useEffect, useState } from "react";
import { callApi, type ApiResult } from "@/lib/callApi";
import { useSavedToast } from "@/hooks/useSavedToast";
import { WrenchIcon } from "@ui/icons";
import { Button } from "@ui/components/button";
import { Textarea } from "@ui/components/textarea";
import { CardHeader } from "@ui/components/card";
import { SettingsCardSkeleton } from "@/components/settingsCardSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { ListRow } from "@ui/mobile/listRow";
import { MaintenanceDesktop } from "./maintenanceDesktop";
import { DangerOutline, MaintenanceSettingsCard, Paragraph2, StyledCardContent, StyledCardFooter } from "./maintenanceSettings.styled";

interface MaintenanceStatus {
  maintenanceMode: boolean;
  message: string | null;
}

const requestStatus = () =>
  callApi<MaintenanceStatus>("/api/admin/settings/maintenance", {
    fallbackError: "Failed to load maintenance status",
  });

export function MaintenanceSettings() {
  const [status, setStatus] = useState<MaintenanceStatus | null>(null);
  const saved = useSavedToast();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const isMobile = useIsMobile();

  // Loading is split in two, so the effect below only sets state in a
  // callback, once the answer has arrived.
  const applyStatus = useCallback((result: ApiResult<MaintenanceStatus>) => {
    if (result.ok) {
      setStatus(result.data);
      setMessage(result.data.message || "");
    } else {
      setError(result.error);
    }
    setLoading(false);
  }, []);

  // The first load uses the initial state (loading, no error).
  useEffect(() => {
    void requestStatus().then(applyStatus);
  }, [applyStatus]);

  const retry = () => {
    setLoading(true);
    setError(null);
    void requestStatus().then(applyStatus);
  };

  const toggle = async (next: boolean) => {
    setSaving(true);
    setError(null);
    const result = await callApi<MaintenanceStatus>("/api/admin/settings/maintenance", {
      method: "PUT",
      body: { maintenanceMode: next, message: message || null },
      fallbackError: "Failed to update maintenance mode",
    });
    if (result.ok) {
      setStatus(result.data);
      saved(next ? "Maintenance mode is on" : "Maintenance mode is off");
    } else setError(result.error);
    setSaving(false);
    return result.ok;
  };

  if (!isMobile) {
    return (
      <MaintenanceDesktop
        loading={loading}
        loadError={status ? null : error}
        onRetry={retry}
        isOn={!!status?.maintenanceMode}
        shownMessage={status?.message ?? null}
        message={message}
        onMessage={setMessage}
        saving={saving}
        error={status ? error : null}
        onToggle={toggle}
      />
    );
  }

  if (loading) return <SettingsCardSkeleton label="Loading maintenance mode" />;
  if (error && !status) return <ErrorState description={error} onRetry={retry} />;

  const isOn = !!status?.maintenanceMode;

  return (
    <MaintenanceSettingsCard data-testid="maintenance-settings-card">
        <CardHeader>
          <ListRow
            variant="bare"
            testId="maintenance-status-banner"
            icon={<WrenchIcon size={20} />}
            tone={isOn ? "danger" : "success"}
            title="Maintenance mode"
            lines={[
              isOn
                ? { content: "On. Only admins can use the app.", tone: "danger" }
                : "Off. The app is live for everyone.",
            ]}
          />
        </CardHeader>
      <StyledCardContent>
        <FormField label="Message people will see" htmlFor="maintenance-message">
          {(control) => (
            <Textarea {...control}
              placeholder="We're performing scheduled maintenance. Please check back shortly."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={saving}
            />
          )}
        </FormField>

        {error && <Paragraph2>{error}</Paragraph2>}
      </StyledCardContent>
      <StyledCardFooter>
        {isOn ? (
          <Button
            variant="default"
            onClick={() => toggle(false)}
            disabled={saving}
            data-testid="maintenance-toggle-off"
          >
            Turn maintenance mode off
          </Button>
        ) : (
            <DangerOutline variant="outline" onClick={() => toggle(true)} disabled={saving} data-testid="maintenance-toggle-on">
              Turn maintenance mode on
            </DangerOutline>
        )}
      </StyledCardFooter>
    </MaintenanceSettingsCard>
  );
}
