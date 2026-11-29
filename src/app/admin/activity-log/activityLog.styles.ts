import { css, type RuleSet } from "styled-components";
/** What an action means, as a tone: made is success, changed or added is info, removed is destructive, a warning for a deleted file. */
export interface ActionStyle {
  bg: RuleSet<object>;
  text: RuleSet<object>;
  icon: RuleSet<object>;
}

export const FALLBACK_ACTION_STYLE: ActionStyle = {
  bg: css`background-color: var(--muted);`,
  text: css`color: var(--foreground);`,
  icon: css`color: var(--muted-foreground);`,
};

export const ACTION_STYLES: Record<string, ActionStyle> = {
  CREATE_VEHICLE: {
    bg: css`
      background-color: var(--success-subtle);
    `,
    text: css`
      color: var(--success-subtle-foreground);
    `,
    icon: css`
      color: var(--success-subtle-foreground);
    `,
  },
  UPDATE_VEHICLE: {
    bg: css`
      background-color: var(--info-subtle);
    `,
    text: css`
      color: var(--info-subtle-foreground);
    `,
    icon: css`
      color: var(--info-subtle-foreground);
    `,
  },
  DELETE_VEHICLE: {
    bg: css`
      background-color: var(--destructive-subtle);
    `,
    text: css`
      color: var(--destructive-subtle-foreground);
    `,
    icon: css`
      color: var(--destructive-subtle-foreground);
    `,
  },
  UPLOAD_DOCUMENT: {
    bg: css`
      background-color: var(--info-subtle);
    `,
    text: css`
      color: var(--info-subtle-foreground);
    `,
    icon: css`
      color: var(--info-subtle-foreground);
    `,
  },
  DELETE_DOCUMENT: {
    bg: css`
      background-color: var(--warning-subtle);
    `,
    text: css`
      color: var(--warning-subtle-foreground);
    `,
    icon: css`
      color: var(--warning-subtle-foreground);
    `,
  },
  PURGE_ACTIVITY_LOG: {
    bg: css`
      background-color: var(--destructive-subtle);
    `,
    text: css`
      color: var(--destructive-subtle-foreground);
    `,
    icon: css`
      color: var(--destructive-subtle-foreground);
    `,
  },
};

export const ACTION_LABELS: Record<string, string> = {
  CREATE_VEHICLE: "Created Vehicle",
  UPDATE_VEHICLE: "Updated Vehicle",
  DELETE_VEHICLE: "Deleted Vehicle",
  UPLOAD_DOCUMENT: "Uploaded Document",
  DELETE_DOCUMENT: "Deleted Document",
  PURGE_ACTIVITY_LOG: "Cleared Old Activity Log",
};
