"use client";

import { DeleteCheckModal } from "@/components/deleteCheckModal";
import { useChangeData } from "@/hooks/useChangeData";
import { useLoadData } from "@/hooks/useLoadData";
import { useSavedToast } from "@/hooks/useSavedToast";
import { formatCurrency } from "@/lib/format";
import { Paragraph } from "@ui/components/text";
import type { ClientBalance, ClientContact, ClientDeployment } from "./clientsPage.types";
import { countWords, listWords } from "./clientsDesktop.utils";

export interface ClientDeleteDesktopProps {
  client: { id: number; name: string; is_active: boolean };
  onClose: () => void;
  onDeleted: () => void;
  /** Marked not active instead. */
  onChanged: () => void;
}

/** Deleting a client from 768px. One with any history can only be marked not active. */
export function ClientDeleteDesktop({ client, onClose, onDeleted, onChanged }: ClientDeleteDesktopProps) {
  const check = useLoadData<{ balance: ClientBalance | null; contacts: ClientContact[]; deployments: ClientDeployment[]; delete_block?: string | null }>(`/api/clients/${client.id}`, {
    fallbackError: "Could not check this client",
  });
  const change = useChangeData();
  const saved = useSavedToast();
  const owes = Number(check.data?.balance?.outstanding ?? 0);
  const attached = [countWords(check.data?.contacts.length ?? 0, "contact"), countWords(check.data?.deployments.length ?? 0, "vehicle")].filter((w): w is string => !!w);
  const blocked = !!check.data?.delete_block;
  // The gate names contacts and vehicles only when there is no statement.
  const history = blocked && !check.data?.delete_block?.startsWith("Not possible until");

  const remove = async () => {
    const result = await change.send(`/api/clients?id=${client.id}`, { method: "DELETE", fallbackError: "Failed to delete" });
    if (!result.ok) return;
    saved("Client deleted", "Client deleted");
    onClose();
    onDeleted();
  };
  const stop = async () => {
    const result = await change.send("/api/clients", { method: "PUT", body: { id: client.id, is_active: false }, fallbackError: "Couldn’t change the client" });
    if (!result.ok) return;
    saved("Marked not active", "Marked not active");
    onClose();
    onChanged();
  };

  return (
    <DeleteCheckModal
      title={blocked ? `${client.name} cannot be deleted` : `Delete ${client.name}?`}
      onClose={onClose}
      checking={check.loading}
      checkError={check.error}
      onRetry={check.reload}
      keepText={blocked && !client.is_active ? "Close" : "Keep client"}
      action={
        !blocked
          ? { label: "Delete client", variant: "destructive", onClick: remove, loading: change.loading, "data-testid": "client-delete-confirm" }
          : client.is_active
            ? { label: "Mark not active", onClick: stop, loading: change.loading, "data-testid": "client-delete-deactivate" }
            : undefined
      }
      busy={change.loading}
      error={change.error}
    >
      {!blocked ? (
        <Paragraph>It has no bills, payments, contacts or vehicles. This cannot be undone.</Paragraph>
      ) : (
        <>
          {owes > 0.004 && <Paragraph>They still owe you {formatCurrency(owes)}.</Paragraph>}
          <Paragraph>
            {history ? "It has bills or payments, and that history must stay." : `It still has ${listWords(attached)}. Remove ${attached.length === 1 && attached[0].startsWith("a ") ? "it" : "them"} first.`}{" "}
            {client.is_active
              ? `${history ? "Mark it" : "Or mark it"} not active instead: the statement stays, and nothing new can be added.`
              : "It is already marked not active, so nothing new can be added."}
          </Paragraph>
        </>
      )}
    </DeleteCheckModal>
  );
}
