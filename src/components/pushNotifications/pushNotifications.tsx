"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@ui/components/button";
import { BellIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { keepPush, pushState, subscribePushState, turnOffPush, turnOnPush, type PushState } from "@/lib/phonePush";
import { Card, Help, Text, Title } from "@/components/installApp/installApp.styled";
import { Problem } from "./pushNotifications.styled";

/** Mounted once for signed-in people: keeps this phone's push matched to who is signed in. Draws nothing. */
export function PushKeeper() {
  const { user } = useAuth();
  const userId = user?.id;
  useEffect(() => {
    if (userId) void keepPush(userId);
  }, [userId]);
  return null;
}

const HELP: Record<Exclude<PushState, "unavailable">, string> = {
  off: "Get alerts on this phone, even when SS Logistics is closed.",
  on: "This phone gets alerts, even when SS Logistics is closed.",
  blocked: "Blocked on this phone. Allow notifications for SS Logistics in the phone’s settings, then come back.",
};

/**
 * The Menu screen's way to turn push notifications on or off for this phone.
 * Hidden where the browser can't do it, and for drivers, who are sent no alerts.
 */
export function PushNotificationsCard() {
  const { user } = useAuth();
  const userId = user?.id ?? "";
  const state = useSyncExternalStore<PushState>(
    subscribePushState,
    () => (userId ? pushState(userId) : "unavailable"),
    () => "unavailable",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (state === "unavailable" || user?.role === "driver") return null;

  const toggle = async () => {
    setBusy(true);
    setError("");
    const result = state === "on" ? await turnOffPush() : await turnOnPush(userId);
    if (!result.ok) setError(result.error);
    setBusy(false);
  };

  return (
    <Card data-testid="push-notifications">
      <BellIcon size={20} />
      <Text>
        <Title>Notifications</Title>
        <Help>{HELP[state]}</Help>
        {error && <Problem role="alert">{error}</Problem>}
      </Text>
      {state !== "blocked" && (
        <Button
          variant={state === "on" ? "outline" : "default"}
          loading={busy}
          aria-label={state === "on" ? "Turn off notifications" : "Turn on notifications"}
          onClick={toggle}
        >
          {state === "on" ? "Turn off" : "Turn on"}
        </Button>
      )}
    </Card>
  );
}
