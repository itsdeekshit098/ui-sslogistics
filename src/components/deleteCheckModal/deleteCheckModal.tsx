"use client";

import type { ReactNode } from "react";
import { FieldStack } from "@/components/desktopParts";
import { Alert } from "@ui/components/alert";
import { Modal, type ModalAction } from "@ui/components/modal";
import { Skeleton } from "@ui/components/skeleton";

export interface DeleteCheckModalProps {
  title: string;
  width?: number;
  onClose: () => void;
  /** Still finding out whether it may be deleted. */
  checking: boolean;
  /** Why that could not be found out. */
  checkError: string | null;
  onRetry: () => void;
  keepText: string;
  /** Delete it, or the safer thing to do instead. Left out when nothing can be done here. */
  action?: ModalAction;
  busy: boolean;
  /** The server's refusal. */
  error: string | null;
  /** What will happen, or what stands in the way. */
  children: ReactNode;
}

/** Asks before a record is deleted on a wide screen, once it is known whether it can be. */
export function DeleteCheckModal({ title, width = 500, onClose, checking, checkError, onRetry, keepText, action, busy, error, children }: DeleteCheckModalProps) {
  const known = !checking && !checkError;
  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      busy={busy}
      width={width}
      title={title}
      secondaryAction={{ label: keepText }}
      primaryAction={known ? action : checkError ? { label: "Try again", onClick: onRetry } : undefined}
    >
      <FieldStack>
        {checking ? (
          <>
            <Skeleton block width="100%" height="1rem" />
            <Skeleton block width="70%" height="1rem" />
          </>
        ) : checkError ? (
          <Alert tone="danger">{checkError}</Alert>
        ) : (
          children
        )}
        {error && (
          <Alert tone="danger" scrollIntoView>
            {error}
          </Alert>
        )}
      </FieldStack>
    </Modal>
  );
}
