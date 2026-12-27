"use client";

import { Alert } from "../../components/alert";
import { Button } from "../../components/button";
import type { FormNoticeProps } from "./formNotice.types";

const OFFLINE = "Not saved. The internet dropped. What you typed is still here.";

/**
 * The one line at the foot of a form that could not be saved: fields to fix,
 * or a save that failed with a way to try again. Draws nothing otherwise.
 */
export function FormNotice({ problems = 0, error, offline = false, onRetry, retrying = false }: FormNoticeProps) {
  if (problems > 0) {
    return (
      <Alert tone="danger" verticalAlign="middle" scrollIntoView>
        {problems === 1 ? "1 thing needs" : `${problems} things need`} fixing before you can save.
      </Alert>
    );
  }
  if (!offline && !error) return null;
  return (
    <Alert
      tone="danger"
      verticalAlign="middle"
      scrollIntoView
      action={
        onRetry && (
          <Button variant="outline" onClick={onRetry} disabled={retrying}>
            {retrying ? "Saving…" : "Try again"}
          </Button>
        )
      }
    >
      {offline ? OFFLINE : error}
    </Alert>
  );
}
