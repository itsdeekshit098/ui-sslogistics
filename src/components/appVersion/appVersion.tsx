"use client";

import { useEffect, useState } from "react";
import { Button } from "@ui/components/button";
import { callApi } from "@/lib/callApi";
import { BUILD_INFO, versionLabel, type BuildInfo } from "@/lib/buildInfo";
import { Newer, NewerText, VersionLink, Wrap } from "./appVersion.styled";

/**
 * The phone Menu's version line, like the Flutter app's `v1.0.0 (12)`. It is
 * the version of the code this screen loaded, which in the home-screen app can
 * be older than what is deployed; when the server has a newer build it says so
 * and offers Reload, which fetches the new code without closing the app.
 */
export function AppVersion() {
  const [serverCommit, setServerCommit] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void callApi<BuildInfo>("/api/system/build", { signal: controller.signal }).then((result) => {
      if (result.ok) setServerCommit(result.data.commit);
    });
    return () => controller.abort();
  }, []);

  const outdated = serverCommit !== null && serverCommit !== BUILD_INFO.commit;

  return (
    <Wrap data-testid="app-version">
      {outdated && (
        <Newer role="status">
          <NewerText>A newer version is out.</NewerText>
          <Button size="sm" variant="outline" onClick={() => window.location.reload()} data-testid="app-version-reload">
            Reload
          </Button>
        </Newer>
      )}
      <VersionLink href="/version">{versionLabel()}</VersionLink>
    </Wrap>
  );
}
