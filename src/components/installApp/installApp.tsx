"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@ui/components/button";
import { SmartphoneIcon } from "@ui/icons";
import { pushIsSetUp } from "@/lib/phonePush";
import { listenForDownloadLinks } from "@/lib/saveFile";
import { SaveFilePrompt } from "@/components/saveFilePrompt";
import { currentInstallMode, listenForInstallPrompt, promptInstall, subscribeInstall } from "./installApp.utils";
import { Card, Help, Text, Title } from "./installApp.styled";

// Runs when the root layout's script loads, ahead of hydration, so Chrome's
// one install event is kept even if it fires before any component mounts.
listenForInstallPrompt();
// In the iPhone home-screen app a download link would open the file with no
// way back; this sends every one to the share sheet instead.
listenForDownloadLinks();

/**
 * Mounted once in the root layout so this module (and its listener) loads on
 * every page. Also holds the "File ready" dialog that downloads in the iPhone
 * home-screen app fall back to.
 */
export function InstallAppListener() {
  return <SaveFilePrompt />;
}

/**
 * The Menu screen's way to put the portal on the home screen, where it opens
 * full screen. Android Chrome gets an Install button; an iPhone gets the two
 * Safari taps, since Safari lets no page install itself. Hidden once the
 * portal is running from the home screen, and in browsers that offer neither.
 */
export function InstallAppCard() {
  const mode = useSyncExternalStore(subscribeInstall, currentInstallMode, () => null);
  const [busy, setBusy] = useState(false);

  if (!mode) return null;

  return (
    <Card data-testid="install-app">
      <SmartphoneIcon size={20} />
      <Text>
        <Title>{mode === "prompt" ? "Install app" : "Open full screen"}</Title>
        <Help>
          {mode === "prompt"
            ? "Adds SS Logistics to your home screen. It opens full screen, without the browser bar."
            : `In Safari, tap Share, then Add to Home Screen. Open it from that icon to use it full screen${pushIsSetUp() ? " and to turn on notifications" : ""}.`}
        </Help>
      </Text>
      {mode === "prompt" && (
        <Button
          size="sm"
          loading={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await promptInstall();
            } finally {
              setBusy(false);
            }
          }}
        >
          Install
        </Button>
      )}
    </Card>
  );
}
