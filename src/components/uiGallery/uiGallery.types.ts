import type { ComponentType } from "react";

/** One editable option in the right-hand panel. */
export type Control =
  | { type: "select"; options: readonly string[]; default: string }
  | { type: "boolean"; default: boolean }
  | { type: "text"; default: string }
  | {
      type: "number";
      default: number;
      min?: number;
      max?: number;
      step?: number;
    };

export type ArgValue = string | number | boolean;
export type Args = Record<string, ArgValue>;

export type StoryGroup =
  "Foundations" | "Actions" | "Inputs" | "Pickers" | "Feedback" | "Navigation" | "Overlays" | "Data display" | "Phone";

/** One component page: the live preview, its options, and the code that matches them. */
export interface Story {
  id: string;
  name: string;
  group: StoryGroup;
  description: string;
  controls: Record<string, Control>;
  /** The live preview. A component, so a story may hold its own state. */
  Preview: ComponentType<{ args: Args }>;
  /** Every variant at once, shown under the live preview. */
  Examples?: ComponentType;
  /** The JSX that matches the current options. */
  code: (args: Args) => string;
  /** Needs a tall or wide stage (a table, a calendar), so the preview is left-aligned. */
  wide?: boolean;
  /**
   * Has a phone look: the preview and the variants are drawn in a frame of
   * this page at a phone width (320, 360, 393 or 430) in light or dark, so
   * the real phone media queries apply. Every Phone story sets it, and so
   * does a desktop component whose phone look changed.
   */
  phone?: boolean;
}
