"use client";

import { FormField } from "@ui/components/formField";
import { useCallback, useEffect, useState } from "react";
import { callApi, type ApiResult } from "@/lib/callApi";
import { useSavedToast } from "@/hooks/useSavedToast";
import { WrenchIcon } from "@ui/icons";
import { Button } from "@ui/components/button";
import { Textarea } from "@ui/components/textarea";
import { CardDescription, CardHeader } from "@ui/components/card";
import { SettingsCardSkeleton } from "@/components/settingsCardSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { ListRow } from "@ui/mobile/listRow";
import { DangerOutline, MaintenanceSettingsCard, MaintenanceStatusBanner, Paragraph2, Row, StyledCardContent, StyledCardFooter } from "./maintenanceSettings.styled";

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
  };

  if (loading) return <SettingsCardSkeleton label="Loading maintenance mode" />;
  if (error && !status) return <ErrorState description={error} onRetry={retry} />;

  const isOn = !!status?.maintenanceMode;

  return (
    <MaintenanceSettingsCard data-testid="maintenance-settings-card">
      {isMobile ? (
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
      ) : (
      <CardHeader>
        <Row>
          <WrenchIcon size={20} />
          Maintenance Mode
        </Row>
        <CardDescription>
          Blocks all non-admin access on web and mobile immediately — use this before making
          risky changes so no one can act on stale data mid-change.
        </CardDescription>
      </CardHeader>
      )}
      <StyledCardContent>
        {!isMobile && <MaintenanceStatusBanner
          $isOn={Boolean(isOn)}
          data-testid="maintenance-status-banner"
        >
          {isOn ? "Maintenance mode is ON — the app is blocked for everyone but admins." : "Maintenance mode is OFF — the app is live."}
        </MaintenanceStatusBanner>}

        <FormField label={isMobile ? "Message people will see" : "Message shown to users (optional)"} htmlFor="maintenance-message">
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
          isMobile ? (
            <DangerOutline variant="outline" onClick={() => toggle(true)} disabled={saving} data-testid="maintenance-toggle-on">
              Turn maintenance mode on
            </DangerOutline>
          ) : (
          <Button
            variant="destructive"
            onClick={() => toggle(true)}
            disabled={saving}
            data-testid="maintenance-toggle-on"
          >
            Turn maintenance mode on
          </Button>
          )
        )}
      </StyledCardFooter>
    </MaintenanceSettingsCard>
  );
}
