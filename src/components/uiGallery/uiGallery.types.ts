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
  "Foundations" | "Actions" | "Inputs" | "Pickers" | "Feedback" | "Navigation" | "Overlays" | "Data display";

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
}
