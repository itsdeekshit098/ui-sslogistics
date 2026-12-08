"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SegmentedControl } from "@ui/components/segmentedControl";
import type { Args, Story } from "./uiGallery.types";
import { Column, Controls, FramePage, PhoneWindow, Stand } from "./uiGallery.phone.styled";

/** The phone widths the switch offers: the narrowest phone, two common ones and the widest. */
export const PHONE_WIDTHS = [320, 360, 393, 430] as const;
export type PhoneTheme = "light" | "dark";

/** The address of a story drawn alone in a frame. */
export function frameUrl(id: string, part: "preview" | "examples", args: Args, theme: PhoneTheme): string {
  const query = new URLSearchParams({ component: id, part, theme, args: JSON.stringify(args) });
  return `/admin/ui-library/frame?${query.toString()}`;
}

/** Messages a frame sends up with its content height, so the window fits it. */
const HEIGHT_MESSAGE = "ui-gallery-frame-height";

function useFrameHeight(name: string, fallback: number) {
  const [height, setHeight] = useState(fallback);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const data = e.data as { type?: string; name?: string; height?: number };
      if (data?.type === HEIGHT_MESSAGE && data.name === name && typeof data.height === "number") {
        setHeight(Math.min(Math.max(data.height, 120), 2400));
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [name]);
  return height;
}

function PhoneFrame({ story, part, args, width, theme }: { story: Story; part: "preview" | "examples"; args: Args; width: number; theme: PhoneTheme }) {
  const src = useMemo(() => frameUrl(story.id, part, args, theme), [story.id, part, args, theme]);
  const height = useFrameHeight(`${story.id}:${part}`, part === "preview" ? 420 : 640);
  return (
    <Stand>
      <PhoneWindow
        title={`${story.name} ${part === "preview" ? "preview" : "variants"} at ${width}px, ${theme}`}
        src={src}
        $width={width}
        $height={height}
        data-testid={`ui-gallery-phone-${part}`}
      />
    </Stand>
  );
}

/**
 * The stage of a phone story: a width switch (320–430) and a light/dark
 * switch over a frame of this page drawn at that width, so the component
 * shows exactly as a phone draws it.
 */
export function PhonePreview({ story, args, part }: { story: Story; args: Args; part: "preview" | "examples" }) {
  const [width, setWidth] = useState<number>(393);
  const [theme, setTheme] = useState<PhoneTheme>("light");
  return (
    <Column>
      <Controls>
        <SegmentedControl
          aria-label="Phone width"
          idPrefix={`ui-gallery-width-${part}`}
          value={String(width)}
          onValueChange={(v) => setWidth(Number(v))}
          items={PHONE_WIDTHS.map((w) => ({ key: String(w), label: `${w}` }))}
        />
        <SegmentedControl
          aria-label="Theme"
          idPrefix={`ui-gallery-theme-${part}`}
          value={theme}
          onValueChange={(v) => setTheme(v as PhoneTheme)}
          items={[
            { key: "light", label: "Light" },
            { key: "dark", label: "Dark" },
          ]}
        />
      </Controls>
      <PhoneFrame story={story} part={part} args={args} width={width} theme={theme} />
    </Column>
  );
}

/**
 * One story drawn alone, inside the frame: its preview or its variants, in
 * the theme the gallery asked for, reporting its height to the gallery.
 */
export function UiGalleryFrame({ story, part, args, theme }: { story: Story; part: "preview" | "examples"; args: Args; theme: PhoneTheme }) {
  const ref = useRef<HTMLDivElement>(null);

  // The frame's theme comes from the gallery, not from the saved choice; the
  // theme script may re-apply the saved one, so keep putting this one back.
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      root.classList.toggle("dark", theme === "dark");
      root.classList.toggle("light", theme === "light");
      root.style.colorScheme = theme;
    };
    apply();
    const watch = new MutationObserver(() => {
      if (root.classList.contains("dark") !== (theme === "dark")) apply();
    });
    watch.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, [theme]);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.parent === window) return;
    const send = () =>
      window.parent.postMessage({ type: HEIGHT_MESSAGE, name: `${story.id}:${part}`, height: Math.ceil(el.scrollHeight) }, window.location.origin);
    send();
    const watch = new ResizeObserver(send);
    watch.observe(el);
    return () => watch.disconnect();
  }, [story.id, part]);

  const { Preview, Examples } = story;
  return (
    <FramePage ref={ref} data-testid="ui-gallery-frame">
      {part === "examples" && Examples ? <Examples /> : <Preview args={args} />}
    </FramePage>
  );
}
