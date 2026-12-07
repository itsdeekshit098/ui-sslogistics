"use client";

import { useState, useSyncExternalStore } from "react";
import { Modal } from "@ui/components/modal";
import { DownloadIcon } from "@ui/icons";
import { closeSavePrompt, currentSavePrompt, shareFile, subscribeSavePrompt } from "@/lib/saveFile";

/**
 * "File ready": shown in the iPhone home-screen app when iOS refused the share
 * sheet because the tap that asked for the file was used up while it was
 * fetched. Tapping "Save or share" is a fresh tap, which iOS accepts, so the
 * file reaches Files or WhatsApp without a download that strands the person.
 */
export function SaveFilePrompt() {
  const prompt = useSyncExternalStore(subscribeSavePrompt, currentSavePrompt, () => null);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setError(null);
    closeSavePrompt();
  };

  return (
    <Modal
      open={prompt !== null}
      onOpenChange={(open) => !open && close()}
      nested
      size="sm"
      icon={<DownloadIcon size={18} />}
      title="File ready"
      description={
        prompt?.canShare === false
          ? `This phone can't save "${prompt.file.name}" from the home-screen app. Open SS Logistics in Safari to download it.`
          : prompt
            ? `Save "${prompt.file.name}" to Files, or send it on WhatsApp or mail.`
            : undefined
      }
      error={error}
      primaryAction={
        prompt?.canShare === false
          ? undefined
          : {
              label: "Save or share",
              "data-testid": "save-file-share",
              onClick: () => {
                if (!prompt) return;
                // Called straight from the tap, so iOS lets the sheet open.
                void shareFile(prompt.file).then((done) => {
                  if (done) close();
                  else setError("Couldn't open the share sheet. Try again.");
                });
              },
            }
      }
      secondaryAction={{ label: "Close", onClick: close }}
    >
      {null}
    </Modal>
  );
}
