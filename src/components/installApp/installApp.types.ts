/** The `beforeinstallprompt` event, which TypeScript's DOM types lack. */
export interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** "prompt": Chrome can install it now; "ios": explain Add to Home Screen; null: nothing to offer. */
export type InstallMode = "prompt" | "ios" | null;
