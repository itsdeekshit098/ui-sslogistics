"use client";

import { useCallback, useEffect, useState } from "react";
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

export function MaintenanceSettings() {
  const [status, setStatus] = useState<MaintenanceStatus | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings/maintenance");
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load maintenance status");
      }
      setStatus(json.data);
      setMessage(json.data.message || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load maintenance status");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const toggle = async (next: boolean) => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings/maintenance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maintenanceMode: next, message: message || null }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to update maintenance mode");
      }
      setStatus(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update maintenance mode");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageSkeleton variant="admin" />;
  if (error && !status) return <ErrorState description={error} onRetry={fetchStatus} />;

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
