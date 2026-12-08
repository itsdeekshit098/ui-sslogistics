"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { UiGalleryFrame, STORIES, type Args } from "@/components/uiGallery";

function Frame() {
  const params = useSearchParams();
  const story = STORIES.find((s) => s.id === params.get("component"));
  if (!story) return null;
  let args: Args = {};
  try {
    args = JSON.parse(params.get("args") ?? "{}") as Args;
  } catch {
    args = {};
  }
  const part = params.get("part") === "examples" ? "examples" : "preview";
  const theme = params.get("theme") === "dark" ? "dark" : "light";
  return <UiGalleryFrame story={story} part={part} args={args} theme={theme} />;
}

/**
 * One UI-library story drawn alone, for the gallery's phone frames
 * (`/admin/ui-library?component=…`): no sidebar, top bar or bottom bar
 * (the admin layout leaves this path bare), so the frame shows only the part.
 */
export default function UiLibraryFramePage() {
  return (
    <Suspense fallback={null}>
      <Frame />
    </Suspense>
  );
}
