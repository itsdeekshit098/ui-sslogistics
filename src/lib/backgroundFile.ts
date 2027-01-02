import { isIosHomeScreenApp, isStandalone } from "@/lib/saveFile";

/**
 * The website's background file (public/sw.js): shows push alerts, the "No
 * internet" screen and, in the iPhone home-screen app only, the logo while the
 * app opens (`?home=1`; Android draws its own). One address per phone, whoever
 * registers it: a second address would replace the first. See decision 0050.
 */
export function registerBackgroundFile(): Promise<ServiceWorkerRegistration> {
  return navigator.serviceWorker.register(isIosHomeScreenApp() ? "/sw.js?home=1" : "/sw.js", { updateViaCache: "none" });
}

/** Every phone that opens the portal from its home screen gets the file, push or not. */
export function keepBackgroundFile() {
  if (!("serviceWorker" in navigator) || !isStandalone()) return;
  // Without it the portal works as before; the next opening tries again.
  registerBackgroundFile().catch(() => undefined);
}
