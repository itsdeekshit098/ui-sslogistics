"use client";

import { useCallback, useEffect, useState } from "react";
import { callApi, type ApiResult } from "@/lib/callApi";
import { WrenchIcon } from "@ui/icons";
import { Button } from "@ui/components/button";
import { Textarea } from "@ui/components/textarea";
import { Label } from "@ui/components/label";
import { CardDescription, CardHeader } from "@ui/components/card";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { Box2, MaintenanceSettingsCard, MaintenanceStatusBanner, Paragraph2, Row, StyledCardContent, StyledCardFooter } from "./maintenanceSettings.styled";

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
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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
    if (result.ok) setStatus(result.data);
    else setError(result.error);
    setSaving(false);
  };

  if (loading) return <PageSkeleton variant="admin" />;
  if (error && !status) return <ErrorState description={error} onRetry={retry} />;

  const isOn = !!status?.maintenanceMode;

  return (
    <MaintenanceSettingsCard data-testid="maintenance-settings-card">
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
      <StyledCardContent>
        <MaintenanceStatusBanner
          $isOn={Boolean(isOn)}
          data-testid="maintenance-status-banner"
        >
          {isOn ? "Maintenance mode is ON — the app is blocked for everyone but admins." : "Maintenance mode is OFF — the app is live."}
        </MaintenanceStatusBanner>

        <Box2>
          <Label htmlFor="maintenance-message">Message shown to users (optional)</Label>
          <Textarea
            id="maintenance-message"
            placeholder="We're performing scheduled maintenance. Please check back shortly."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={saving}
          />
        </Box2>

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
          <Button
            variant="destructive"
            onClick={() => toggle(true)}
            disabled={saving}
            data-testid="maintenance-toggle-on"
          >
            Turn maintenance mode on
          </Button>
        )}
      </StyledCardFooter>
    </MaintenanceSettingsCard>
  );
}
