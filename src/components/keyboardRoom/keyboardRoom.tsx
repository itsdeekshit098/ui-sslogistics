"use client";

import { useKeyboardRoom } from "@ui/hooks/useKeyboardRoom";

/** Draws nothing: keeps sheets and fields clear of the phone's keyboard on every page. */
export function KeyboardRoom() {
  useKeyboardRoom();
  return null;
}
