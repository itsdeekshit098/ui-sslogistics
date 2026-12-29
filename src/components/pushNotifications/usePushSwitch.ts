import { useState, useSyncExternalStore } from "react";
import { useAuth } from "@/context/AuthContext";
import { pushState, subscribePushState, turnOffPush, turnOnPush, type PushState } from "@/lib/phonePush";

/** Push on this phone for the person signed in: its state, and turning it on or off. `toggle` must be called straight from a tap. */
export function usePushSwitch() {
  const { user } = useAuth();
  const userId = user?.id ?? "";
  const state = useSyncExternalStore<PushState>(
    subscribePushState,
    () => (userId ? pushState(userId) : "unavailable"),
    () => "unavailable",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const toggle = async () => {
    setBusy(true);
    setError("");
    const result = state === "on" ? await turnOffPush() : await turnOnPush(userId);
    if (!result.ok) setError(result.error);
    setBusy(false);
  };

  return { state, busy, error, toggle };
}
