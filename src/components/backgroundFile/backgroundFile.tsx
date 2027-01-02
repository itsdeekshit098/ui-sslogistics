"use client";

import { useEffect } from "react";
import { keepBackgroundFile } from "@/lib/backgroundFile";

/** Draws nothing: keeps the background file (public/sw.js) on a phone that opens the portal from its home screen. */
export function BackgroundFile() {
  useEffect(() => keepBackgroundFile(), []);
  return null;
}
