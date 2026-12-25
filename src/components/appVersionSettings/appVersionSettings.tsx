"use client";

import { FormField } from "@ui/components/formField";
import { useCallback, useEffect, useState } from "react";
import { callApi, type ApiResult } from "@/lib/callApi";
import { useSavedToast } from "@/hooks/useSavedToast";
import { UploadCloudIcon } from "@ui/icons";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Textarea } from "@ui/components/textarea";
import { CardDescription, CardHeader } from "@ui/components/card";
import { SettingsCardSkeleton } from "@/components/settingsCardSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { SmartphoneIcon } from "@ui/icons";
import { ListRow } from "@ui/mobile/listRow";
import { AppVersionSettingsCard, AppVersionStatusBanner, Paragraph2, Row, StyledCardContent, StyledCardFooter } from "./appVersionSettings.styled";

interface AppVersionConfig {
  minAndroidVersionCode: number | null;
  forceUpdateMessage: string | null;
}

const requestConfig = () =>
  callApi<AppVersionConfig>("/api/admin/settings/app-version", {
    fallbackError: "Failed to load app version settings",
  });

export function AppVersionSettings() {
  const [config, setConfig] = useState<AppVersionConfig | null>(null);
  const [versionCode, setVersionCode] = useState("");
  const saved = useSavedToast();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const isMobile = useIsMobile();

  // Loading is split in two, so the effect below only sets state in a
  // callback, once the answer has arrived.
  const applyConfig = useCallback((result: ApiResult<AppVersionConfig>) => {
    if (result.ok) {
      setConfig(result.data);
      setVersionCode(result.data.minAndroidVersionCode?.toString() ?? "");
      setMessage(result.data.forceUpdateMessage || "");
    } else {
      setError(result.error);
    }
    setLoading(false);
  }, []);

  // The first load uses the initial state (loading, no error).
  useEffect(() => {
    void requestConfig().then(applyConfig);
  }, [applyConfig]);

  const retry = () => {
    setLoading(true);
    setError(null);
    void requestConfig().then(applyConfig);
  };

  const save = async (nextVersionCode: number | null) => {
    setSaving(true);
    setError(null);
    const result = await callApi("/api/admin/settings/app-version", {
      method: "PUT",
      body: { minAndroidVersionCode: nextVersionCode, message: message || null },
      fallbackError: "Failed to update app version settings",
    });
    if (result.ok) {
      setConfig({
        minAndroidVersionCode: nextVersionCode,
        forceUpdateMessage: message || null,
      });
      setVersionCode(nextVersionCode?.toString() ?? "");
      saved("App version saved");
    } else {
      setError(result.error);
    }
    setSaving(false);
  };

  if (loading) return <SettingsCardSkeleton label="Loading app version" />;
  if (error && !config) return <ErrorState description={error} onRetry={retry} />;

  const isOn = !!config?.minAndroidVersionCode;
  const parsedVersionCode = versionCode.trim() === "" ? null : Number(versionCode);
  const isValidVersionCode =
    parsedVersionCode === null || (Number.isInteger(parsedVersionCode) && parsedVersionCode > 0);

  return (
    <AppVersionSettingsCard data-testid="app-version-settings-card">
      {isMobile ? (
        <CardHeader>
          <ListRow
            variant="bare"
            testId="app-version-status-banner"
            icon={<SmartphoneIcon size={20} />}
            tone={isOn ? "warning" : "primary"}
            title={isMobile ? "Force app update" : "Required app version"}
            lines={[
              isOn
                ? `Enforced. Builds below ${config?.minAndroidVersionCode} must update before they can be used.`
                : "Not enforced. Phones on an older build are not asked to update.",
            ]}
          />
        </CardHeader>
      ) : (
      <CardHeader>
        <Row>
          <UploadCloudIcon size={20} />
          Force App Update
        </Row>
        <CardDescription>
          Blocks the Android app with a non-dismissible update popup for anyone on a build older
          than the minimum version code below. Leave blank to disable enforcement.
        </CardDescription>
      </CardHeader>
      )}
      <StyledCardContent>
        {!isMobile && <AppVersionStatusBanner
          $isOn={Boolean(isOn)}
          data-testid="app-version-status-banner"
        >
          {isOn
            ? `Force update is ON — builds below versionCode ${config?.minAndroidVersionCode} are blocked.`
            : "Force update is OFF — no minimum version enforced."}
        </AppVersionStatusBanner>}

        <FormField label={isMobile ? "Lowest Android version allowed" : "Minimum Android versionCode"} htmlFor="min-version-code" error={!isValidVersionCode ? "Must be a positive whole number, or blank." : undefined}>
          {(control) => (
            <Input {...control}
              type="number"
              min={1}
              step={1}
              placeholder="e.g. 5"
              value={versionCode}
              onChange={(e) => setVersionCode(e.target.value)}
              disabled={saving}
            />
          )}
        </FormField>

        <FormField label={isMobile ? "Message people will see" : "Message shown to users (optional)"} htmlFor="app-version-message">
          {(control) => (
            <Textarea {...control}
              placeholder="A new version is available. Please update to continue."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={saving}
            />
          )}
        </FormField>

        {error && <Paragraph2>{error}</Paragraph2>}
      </StyledCardContent>
      <StyledCardFooter>
        <Button
          variant="default"
          onClick={() => save(parsedVersionCode)}
          disabled={saving || !isValidVersionCode}
          data-testid="app-version-save"
        >
          Save
        </Button>
        {isOn && (
          <Button
            variant="destructive"
            onClick={() => save(null)}
            disabled={saving}
            data-testid="app-version-clear"
          >
            {isMobile ? "Stop enforcing" : "Clear (disable enforcement)"}
          </Button>
        )}
      </StyledCardFooter>
    </AppVersionSettingsCard>
  );
}
