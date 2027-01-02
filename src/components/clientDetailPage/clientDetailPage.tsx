"use client";

import { labelFromCode } from "@/lib/format";
import { css } from "styled-components";
import React, { useState } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { useChangeData } from "@/hooks/useChangeData";
import { useSavedToast } from "@/hooks/useSavedToast";
import { useOptionalToast } from "@ui/components/toast";
import { useRouter } from "next/navigation";
import { deleteWords } from "@/lib/confirmWords";
import { lazyModal } from "@/lib/lazyModal";
import { Building2Icon, UndoIcon, ReceiptIcon, PhoneIcon, TruckIcon, PlusIcon, UserIcon, FileTextIcon, WalletIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { Button } from "@ui/components/button";
import { tabPanelProps } from "@ui/components/tabs";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { DataTable } from "@ui/patterns/dataTable";
import { Pagination } from "@ui/components/pagination";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { Modal, ModalTitle, ModalDescription } from "@ui/components/modal";
import { AttachmentsPanel } from "@/components/attachmentsPanel";
import { ClientDeleteDesktop } from "@/components/clientsPage/clientDeleteDesktop";
import { ClientDetailDesktop, ClientDetailDesktopSkeleton } from "./clientDetailDesktop";
import { LedgerEntryForm } from "./ledgerEntryForm";
import { LedgerEntryModal } from "./ledgerEntryModal";
import { ContactModal } from "./contactModal";
import { DeploymentModal } from "./deploymentModal";
import { ClientDetailPhoneHead, ClientDetailPhoneSkeleton, ClientEntryPhoneRow } from "./clientDetailPhone";
import { entryTitle, removeContactWords, removeDeploymentWords, undoClientEntryWords } from "./clientDetailPhone.utils";
import { Hint } from "@/components/phoneDetail";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { todayInIndia } from "@/lib/dateOnly";
import type { RowAction } from "@ui/patterns/dataTable";
import type { ConfirmPhoneView } from "@ui/patterns/confirmModal";
import type {
  Client,
  ClientBalance,
  ClientContact,
  ClientDeployment,
  LedgerEntry,
} from "@/components/clientsPage/clientsPage.types";
import { describeFleetMix } from "@/components/clientsPage/clientsPage.utils";
import { ClientContactsPhone, ClientVehiclesPhone } from "./clientTabsPhone";
import { formatBankAccountLabel } from "@/components/bankAccountsPage/bankAccountsPage.types";
import { formatDate } from "@/lib/format";
import { Text } from "@ui/components/text";
import { Box2, Box3, Box4, Box5, Box7, Row6, StyledModalBody, StyledModalHeader, StyledModalContent, StyledError } from "./clientDetailPage.styled";

const ClientModal = lazyModal(() => import("@/components/clientModal").then((m) => m.ClientModal));
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

const ALL_TABS = [
  { key: "statement", label: "Statement" },
  { key: "contacts", label: "Contacts" },
  { key: "vehicles", label: "Vehicles" },
];

type ClientProfile = Omit<Client, "balance" | "deployment_mix">;

/**
 * The client page's shapes while it loads: drawn by the page itself and by the
 * route's loading screen, so a tap on a client shows them at once.
 */
export function ClientDetailSkeleton() {
  const isMobile = useIsMobile();
  return isMobile ? <ClientDetailPhoneSkeleton /> : <ClientDetailDesktopSkeleton />;
}

export function ClientDetailPage({ clientId }: { clientId: number }) {
  const { userRole, loading: authLoading } = useAuth();
  const canManage = isAdminRole(userRole);
  const isMobile = useIsMobile();

  const clientData = useLoadData<{
    client: ClientProfile;
    balance: ClientBalance;
    contacts: ClientContact[];
    deployments: ClientDeployment[];
    fleet_mix: Record<string, number>;
    bill_count?: number;
    delete_block?: string | null;
  }>(authLoading ? null : `/api/clients/${clientId}`, { fallbackError: "Failed to load client" });
  const client = clientData.data?.client ?? null;
  const balance = clientData.data?.balance ?? null;
  const contacts = clientData.data?.contacts ?? [];
  const deployments = clientData.data?.deployments ?? [];
  const fleetMix = clientData.data?.fleet_mix ?? {};
  const { loading: fetching, reload: fetchClient } = clientData;

  const [entriesPage, setEntriesPage] = useState(1);
  const [entriesPageSize, setEntriesPageSize] = useState(10);
  const entriesParams = new URLSearchParams({ page: String(entriesPage), page_size: String(entriesPageSize) });
  const entryList = useLoadData<{ data: LedgerEntry[]; total: number }>(
    authLoading ? null : `/api/clients/${clientId}/entries?${entriesParams}`,
    { fallbackError: "Failed to load statement" },
  );
  const entries = entryList.data?.data ?? [];
  const entriesTotal = entryList.data?.total ?? 0;
  const { loading: entriesFetching, reload: fetchEntries } = entryList;

  const [activeTab, setActiveTab] = useState("statement");
  // Either load failing shows above the statement.
  const error = clientData.error ?? entryList.error;

  const [ledgerModal, setLedgerModal] = useState<"BILL" | "PAYMENT" | null>(null);
  const [contactModal, setContactModal] = useState<{ contact: ClientContact | null } | null>(
    null,
  );
  const [deploymentModal, setDeploymentModal] = useState<{
    deployment: ClientDeployment | null;
  } | null>(null);
  const [attachmentsEntry, setAttachmentsEntry] = useState<LedgerEntry | null>(null);

  const [confirm, setConfirm] = useState<
    | { kind: "client" }
    | { kind: "reverse"; entry: LedgerEntry }
    | { kind: "contact"; contact: ClientContact }
    | { kind: "deployment"; deployment: ClientDeployment }
    | null
  >(null);
  const confirmAction = useChangeData();
  const [editing, setEditing] = useState(false);
  const toggle = useChangeData();
  const saved = useSavedToast();
  const { toast } = useOptionalToast();
  const router = useRouter();

  /** Any money change alters the balance as well as the list it happened in. */
  const refreshAll = () => {
    fetchClient();
    fetchEntries();
  };

  const handleConfirm = async () => {
    if (!confirm) return;
    if (confirm.kind === "client") {
      const removed = await confirmAction.send(`/api/clients?id=${clientId}`, { method: "DELETE", fallbackError: "Failed to delete" });
      if (!removed.ok) return;
      saved("Client deleted", "Client deleted");
      router.replace("/admin/clients");
      return;
    }
    const result =
      confirm.kind === "reverse"
        ? await confirmAction.send(`/api/clients/${clientId}/entries/${confirm.entry.id}/reverse`, {
            method: "POST",
            body: {},
            fallbackError: "Failed",
          })
        : confirm.kind === "contact"
          ? await confirmAction.send(`/api/clients/${clientId}/contacts?contact_id=${confirm.contact.id}`, {
              method: "DELETE",
              fallbackError: "Failed",
            })
          : await confirmAction.send(
              `/api/clients/${clientId}/deployments?deployment_id=${confirm.deployment.id}`,
              { method: "DELETE", fallbackError: "Failed" },
            );
    if (!result.ok) return;
    if (confirm.kind === "reverse") {
      const what = confirm.entry.direction === "CREDIT" ? "Payment" : "Bill";
      saved(`${what} undone`, `${what} reversed`);
    } else {
      const words = confirm.kind === "contact" ? "Contact removed" : "Vehicle removed";
      saved(words, words);
    }
    setConfirm(null);
    refreshAll();
  };

  const toggleActive = async () => {
    if (!client || toggle.loading) return;
    const result = await toggle.send("/api/clients", {
      method: "PUT",
      body: { id: clientId, is_active: !client.is_active },
      fallbackError: "Couldn’t change the client",
    });
    if (!result.ok) {
      toast({ title: result.error, tone: "danger" });
      return;
    }
    saved(client.is_active ? "Marked not active" : "Marked active");
    fetchClient();
  };

  if (authLoading || (fetching && !client)) return <ClientDetailSkeleton />;

  if (error && !client) {
    return (
      <ErrorState title="Couldn't load client" description={error} onRetry={fetchClient} onBack={() => router.push("/admin/clients")} backLabel="All clients" />
    );
  }

  if (!client) return null;

  const outstanding = Number(balance?.outstanding ?? 0);
  const fleetSummary = describeFleetMix(fleetMix);
  // A refresh after a save keeps the page on screen, so the figures are dimmed
  // while they are known to be stale rather than silently standing still.
  const refreshing = fetching;

  const confirmPhone = (): ConfirmPhoneView | null => {
    if (!confirm) return null;
    if (confirm.kind === "client") {
      return {
        ...deleteWords("client", { name: client.name, lines: [client.location?.trim()], text: "They have no bills, payments, contacts or vehicles." }),
        icon: client.party_kind === "INDIVIDUAL" ? <UserIcon size={20} /> : <Building2Icon size={20} />,
        tone: client.is_active ? "violet" : "neutral",
      };
    }
    if (confirm.kind === "reverse") {
      const credit = confirm.entry.direction === "CREDIT";
      return {
        ...undoClientEntryWords(confirm.entry, client.name, todayInIndia()),
        wideText: "What they owe is worked out again. Both entries stay on the statement, so the history is complete.",
        icon: credit ? <WalletIcon size={20} /> : <FileTextIcon size={20} />,
        tone: credit ? "success" : "neutral",
      };
    }
    if (confirm.kind === "contact") {
      return { ...removeContactWords(confirm.contact, client.name), icon: <UserIcon size={20} /> };
    }
    return { ...removeDeploymentWords(confirm.deployment, client.name), icon: <TruckIcon size={20} />, tone: "success" };
  };

  // An individual has no separate points of contact — they are their own
  // contact — so the Contacts tab only makes sense for a company.
  const isIndividual = client.party_kind === "INDIVIDUAL";
  const counts: Record<string, number> = { contacts: contacts.length, vehicles: deployments.length };
  const tabs = (isIndividual ? ALL_TABS.filter((t) => t.key !== "contacts") : ALL_TABS).map((tab) => ({
    ...tab,
    badge: counts[tab.key],
  }));
  const effectiveTab = isIndividual && activeTab === "contacts" ? "statement" : activeTab;
  const details = [
    client.location,
    client.gst_number && `GST ${client.gst_number}`,
    fleetSummary,
    client.bank_accounts
      ? `Pays into ${formatBankAccountLabel(client.bank_accounts, client.bank_accounts.entities?.name)}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const today = todayInIndia();
  // On a phone a statement line is tapped for what can be done to it.
  const entryActions: RowAction<LedgerEntry>[] = [
    {
      key: "proof",
      label: (entry) => (entry.attachment_count > 0 ? `Payment proof (${entry.attachment_count})` : "Add payment proof"),
      icon: <ReceiptIcon size={18} />,
      onClick: (entry) => setAttachmentsEntry(entry),
    },
    ...(canManage
      ? [
          {
            key: "reverse",
            label: "Undo",
            icon: <UndoIcon size={18} />,
            variant: "danger" as const,
            hidden: (entry: LedgerEntry) => entry.is_reversed || entry.is_reversal,
            onClick: (entry: LedgerEntry) => setConfirm({ kind: "reverse", entry }),
          },
        ]
      : []),
  ];

  const closeProof = () => {
    setAttachmentsEntry(null);
    // The row's attachment_count badge only refreshes with the list.
    fetchEntries();
  };

  const statementPaging = {
    page: entriesPage,
    pageSize: entriesPageSize,
    onPageChange: setEntriesPage,
    onPageSizeChange: (size: number) => {
      setEntriesPageSize(size);
      setEntriesPage(1);
    },
  };

  const dialogs = (
    <>
      {editing && (
        <ClientModal
          isOpen
          clientToEdit={{ ...client, balance: balance ?? undefined, deployment_mix: fleetMix } as Client}
          onClose={() => setEditing(false)}
          onSuccess={() => fetchClient()}
        />
      )}

      {ledgerModal && !isMobile && <LedgerEntryForm client={client} balance={balance} kind={ledgerModal} onClose={() => setLedgerModal(null)} onSaved={refreshAll} />}
      {ledgerModal && isMobile && (
        <LedgerEntryModal
          isOpen
          clientId={clientId}
          kind={ledgerModal}
          outstanding={outstanding}
          clientName={client?.name}
          onClose={() => setLedgerModal(null)}
          onSuccess={refreshAll}
        />
      )}

      {contactModal && (
        <ContactModal
          isOpen
          clientId={clientId}
          clientName={client.name}
          contactToEdit={contactModal.contact}
          onClose={() => setContactModal(null)}
          onSuccess={() => fetchClient()}
        />
      )}

      {deploymentModal && (
        <DeploymentModal
          isOpen
          clientId={clientId}
          clientName={client.name}
          deploymentToEdit={deploymentModal.deployment}
          onClose={() => setDeploymentModal(null)}
          onSuccess={() => fetchClient()}
        />
      )}

      {attachmentsEntry && !isMobile && (
        <Modal
          open
          onOpenChange={(open) => !open && closeProof()}
          width={520}
          title="Bill or payment proof"
          description={`${client.name} · ${entryTitle(attachmentsEntry)} · ${formatDate(attachmentsEntry.entry_date)}`}
          primaryAction={{ label: "Done", onClick: closeProof }}
        >
          <AttachmentsPanel
            ownerType="client_entry"
            ownerId={attachmentsEntry.id}
            canManage={canManage}
            accept="image/*,application/pdf,text/plain"
            layout="list"
            adding={{ first: "Add the first file", another: "Add another file", text: "Bill copy, cheque photo or bank slip." }}
          />
        </Modal>
      )}
      {attachmentsEntry && isMobile && (
        <Modal
          open
          onOpenChange={(open) => !open && closeProof()}
        >
          <StyledModalContent>
            <StyledModalHeader>
              <ModalTitle>Payment Proof</ModalTitle>
              <ModalDescription>
                {labelFromCode(attachmentsEntry.entry_type)} · {formatDate(attachmentsEntry.entry_date)}
              </ModalDescription>
            </StyledModalHeader>
            <StyledModalBody>
              <AttachmentsPanel
                ownerType="client_entry"
                ownerId={attachmentsEntry.id}
                canManage={canManage}
                accept="image/*,application/pdf,text/plain"
                layout="list"
              />
            </StyledModalBody>
          </StyledModalContent>
        </Modal>
      )}

      {confirm?.kind === "client" && !isMobile && (
        <ClientDeleteDesktop client={client} onClose={() => setConfirm(null)} onDeleted={() => router.replace("/admin/clients")} onChanged={() => fetchClient()} />
      )}
      <ConfirmModal
        isOpen={!!confirm && (confirm.kind !== "client" || isMobile)}
        onClose={() => {
          setConfirm(null);
          confirmAction.clearError();
        }}
        onConfirm={handleConfirm}
        title={confirmPhone()?.title ?? ""}
        description=""
        isLoading={confirmAction.loading}
        error={confirmAction.error}
        phone={confirmPhone()}
      />
    </>
  );

  if (!isMobile) {
    return (
      <>
        <ClientDetailDesktop
          client={client}
          balance={balance}
          billCount={clientData.data?.bill_count}
          contacts={contacts}
          deployments={deployments}
          fleetMix={fleetMix}
          canManage={canManage}
          refreshing={refreshing}
          error={clientData.error}
          statement={{ entries, total: entriesTotal, loading: entriesFetching, error: entryList.error, onRetry: fetchEntries, ...statementPaging }}
          tab={effectiveTab}
          onTab={setActiveTab}
          onAdd={setLedgerModal}
          onEdit={() => setEditing(true)}
          onToggleActive={() => void toggleActive()}
          onDelete={() => setConfirm({ kind: "client" })}
          onProof={setAttachmentsEntry}
          onUndo={(entry) => setConfirm({ kind: "reverse", entry })}
          onContact={(contact) => setContactModal({ contact })}
          onRemoveContact={(contact) => setConfirm({ kind: "contact", contact })}
          onVehicle={(deployment) => setDeploymentModal({ deployment })}
          onRemoveVehicle={(deployment) => setConfirm({ kind: "deployment", deployment })}
        />
        {dialogs}
      </>
    );
  }

  return (
    <Box2>
      <ClientDetailPhoneHead
        client={client}
        contacts={contacts}
        balance={balance}
        sub={details}
        canManage={canManage}
        refreshing={refreshing}
        onAdd={setLedgerModal}
        menu={{
          deleteBlock: clientData.data?.delete_block ?? null,
          onEdit: () => setEditing(true),
          onToggleActive: () => void toggleActive(),
          onDelete: () => setConfirm({ kind: "client" }),
        }}
      />

      <Box3 className="ss-panel">
        <Box4>
          {/* Phones use the pill switch every other record page uses. */}
          <SegmentedControl
            idPrefix="client-detail"
            fullWidth
            items={tabs.map((t) => ({ key: t.key, label: t.label, count: t.badge }))}
            value={effectiveTab}
            onValueChange={setActiveTab}
          />
        </Box4>

        <Box5
          {...tabPanelProps(effectiveTab, "client-detail")}
        >
          {error && (
          <StyledError tone="danger" scrollIntoView>
            {error}
          </StyledError>
        )}

          {effectiveTab === "statement" ? (
            <LoadingOverlay busy={entriesFetching}>
              {/* The empty state waits for the fetch to settle, so a freshly
                  added bill never flashes "nothing here yet" on its way in. */}
              {!entriesFetching && !entryList.error && entries.length === 0 ? (
              <EmptyState
                title="Nothing on the statement yet"
                description="Add a bill or record a payment to start this client's account."
                icon={ReceiptIcon}
              />
            ) : (
              <>
                <DataTable
                  columns={[{ key: "entry", header: "Entry", mobile: "title", cell: (entry) => entryTitle(entry) }]}
                  data={entries}
                  loading={entriesFetching && !entryList.data}
                  rowKey={(entry) => entry.id}
                  showActions
                  rowActions={entryActions}
                  mobileCard={(entry) => <ClientEntryPhoneRow entry={entry} today={today} />}
                  rowCss={(entry) =>
                    entry.is_reversed
                      ? css`
                          text-decoration-line: line-through;
                          opacity: 50%;
                        `
                      : undefined
                  }
                  mobileLayout="cards"
                />
                {canManage && (
                  <Hint>Entries can&rsquo;t be edited or deleted. Tap one to undo it.</Hint>
                )}

                <Pagination
                  {...statementPaging}
                  totalCount={entriesTotal}
                  loading={entriesFetching}
                />
              </>
              )}
            </LoadingOverlay>
          ) : effectiveTab === "contacts" ? (
            <Box7>
              {canManage && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setContactModal({ contact: null })}
                  icon={<PlusIcon size={16} />}
                >
                  Add contact
                </Button>
              )}

              <LoadingOverlay busy={refreshing}>
                {!refreshing && contacts.length === 0 ? (
                <EmptyState
                  title="No contacts yet"
                  description="Add the people at this company worth having a number for."
                  icon={PhoneIcon}
                />
              ) : (
                <ClientContactsPhone
                  rows={contacts}
                  canManage={canManage}
                  onEdit={(contact) => setContactModal({ contact })}
                  onRemove={(contact) => setConfirm({ kind: "contact", contact })}
                />
              )}
              </LoadingOverlay>
            </Box7>
          ) : (
            <Box7>
              <Row6>
                <Text />
                {canManage && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeploymentModal({ deployment: null })}
                    icon={<PlusIcon size={16} />}
                  >
                    Add vehicle
                  </Button>
                )}
              </Row6>

              <LoadingOverlay busy={refreshing}>
                {!refreshing && deployments.length === 0 ? (
                <EmptyState
                  title="No vehicles recorded"
                  description="Add the vehicles running for this client — either from your fleet or described by type."
                  icon={TruckIcon}
                />
              ) : (
                <ClientVehiclesPhone
                  rows={deployments}
                  canManage={canManage}
                  onEdit={(deployment) => setDeploymentModal({ deployment })}
                  onRemove={(deployment) => setConfirm({ kind: "deployment", deployment })}
                />
              )}
              </LoadingOverlay>
            </Box7>
          )}
        </Box5>
      </Box3>

      {dialogs}
    </Box2>
  );
}
