import { css, type RuleSet } from "styled-components";
import type { ActionTone } from "./activityLog.utils";

/** Tile, title and icon colours for each tone, from theme tokens so dark mode reads well. */
export interface ToneStyle {
  bg: RuleSet<object>;
  text: RuleSet<object>;
  icon: RuleSet<object>;
}

function tone(name: string): ToneStyle {
  return {
    bg: css`background-color: var(--${name}-subtle);`,
    text: css`color: var(--foreground);`,
    icon: css`color: var(--${name}-subtle-foreground);`,
  };
}

export const TONE_STYLES: Record<ActionTone, ToneStyle> = {
  success: tone("success"),
  info: tone("info"),
  warning: tone("warning"),
  destructive: tone("destructive"),
  neutral: {
    bg: css`background-color: var(--muted);`,
    text: css`color: var(--foreground);`,
    icon: css`color: var(--muted-foreground);`,
  },
};
