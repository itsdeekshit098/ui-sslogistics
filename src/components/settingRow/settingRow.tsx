"use client";

import type { ReactNode } from "react";
import { Alert } from "@ui/components/alert";
import { Button } from "@ui/components/button";
import { Skeleton } from "@ui/components/skeleton";
import { About, Line, Name, Setting, Trouble, Words } from "./settingRow.styled";

export interface SettingRowProps {
  title: string;
  text: string;
  /** How it is set now: a label. */
  status: ReactNode;
  /** The button that changes it. */
  action: ReactNode;
  loading: boolean;
  /** It could not be read, so it can't be changed yet either. */
  loadError: string | null;
  onRetry: () => void;
  /** The last change was refused. */
  error?: string | null;
  /** The setting's pop-up. */
  children?: ReactNode;
  "data-testid"?: string;
}

/** One setting on the wide Settings page: what it is, how it is set, and a button. */
export function SettingRow({ title, text, status, action, loading, loadError, onRetry, error, children, "data-testid": testId }: SettingRowProps) {
  return (
    <Setting data-testid={testId} aria-busy={loading || undefined}>
      <Line>
        <Words>
          <Name level={3}>{title}</Name>
          <About>{loadError ? `This did not load. ${loadError}` : text}</About>
        </Words>
        {loading ? (
          <Skeleton width="7rem" height="2.5rem" />
        ) : loadError ? (
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        ) : (
          <>
            {status}
            {action}
          </>
        )}
      </Line>
      {error && !loadError && (
        <Trouble>
          <Alert tone="danger">{error}</Alert>
        </Trouble>
      )}
      {children}
    </Setting>
  );
}
