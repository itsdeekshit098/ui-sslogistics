"use client";

import { useCallback, useState } from "react";

const KEY = "ss-menu-open";

function remembered(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(KEY) !== "no";
  } catch {
    // Storage can be switched off in the browser; the menu then just starts open.
    return true;
  }
}

/** Whether the desktop menu shows its names, remembered on this computer. */
export function useMenuOpen(): [boolean, () => void] {
  const [open, setOpen] = useState(remembered);
  const toggle = useCallback(() => {
    setOpen((was) => {
      try {
        window.localStorage.setItem(KEY, was ? "no" : "yes");
      } catch {
        // Nothing to remember it in; it still opens and closes.
      }
      return !was;
    });
  }, []);
  return [open, toggle];
}
