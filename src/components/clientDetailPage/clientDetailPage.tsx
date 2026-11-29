"use client";

import { css } from "styled-components";
import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { PencilIcon, Trash2Icon, UndoIcon, ReceiptIcon, HandCoinsIcon, CheckCircleIcon, PhoneIcon, TruckIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { Button } from "@ui/components/button";
import { Badge } from "@ui/components/badge";
import { Tabs } from "@ui/components/tabs";
import { StatCard } from "@ui/patterns/statCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Money } from "@ui/components/money";
import { DataTable } from "@ui/patterns/dataTable";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { Pagination } from "@ui/components/pagination";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { Modal, ModalTitle, ModalDescription } from "@ui/components/modal";
import { AttachmentsPanel } from "@/components/attachmentsPanel";
import { LedgerEntryModal } from "./ledgerEntryModal";
import { ContactModal } from "./contactModal";
import { DeploymentModal } from "./deploymentModal";
import type {
  Client,
  ClientBalance,
  ClientContact,
  ClientDeployment,
  LedgerEntry,
} from "@/components/clientsPage/clientsPage.types";
import { describeDeployment, describeFleetMix } from "@/components/clientsPage/clientsPage.utils";
import { formatBankAccountLabel } from "@/components/bankAccountsPage/bankAccountsPage.types";
import { formatCurrency, formatDate, formatMonth } from "@/lib/format";
import { Text } from "@ui/components/text";
import { Box10, Box11, Box2, Box3, Box4, Box5, Box6, Box7, Box8, Box9, Grid, Grid2, Paragraph2, Row, Row2, Row3, Row4, Row5, Row6, Row7, Stack, StyledAnchor, StyledAnchor2, StyledButton, StyledModalBody, StyledModalHeader, Text2, Text3, Text4, Text5, StyledModalContent, StyledPlusIcon, StyledReceiptIcon, StyledFileTextIcon } from "./clientDetailPage.styled";

const ConfirmModal = dynamic(
  () => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal),
  { ssr: false },
);

const ALL_TABS = [
  { key: "statement", label: "Statement" },
  { key: "contacts", label: "Contacts" },
  { key: "vehicles", label: "Vehicles" },
];

type ClientProfile = Omit<Client, "balance" | "deployment_mix">;

export function ClientDetailPage({ clientId }: { clientId: number }) {
  const { userRole, loading: authLoading } = useAuth();
  const canManage = isAdminRole(userRole);

  const [client, setClient] = useState<ClientProfile | null>(null);
  const [balance, setBalance] = useState<ClientBalance | null>(null);
  const [contacts, setContacts] = useState<ClientContact[]>([]);
  const [deployments, setDeployments] = useState<ClientDeployment[]>([]);
  const [fleetMix, setFleetMix] = useState<Record<string, number>>({});

  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [entriesTotal, setEntriesTotal] = useState(0);
  const [entriesPage, setEntriesPage] = useState(1);
  const [entriesPageSize, setEntriesPageSize] = useState(10);

  const [activeTab, setActiveTab] = useState("statement");
  const [fetching, setFetching] = useState(true);
  const [entriesFetching, setEntriesFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [ledgerModal, setLedgerModal] = useState<"BILL" | "PAYMENT" | null>(null);
  const [contactModal, setContactModal] = useState<{ contact: ClientContact | null } | null>(
    null,
  );
  const [deploymentModal, setDeploymentModal] = useState<{
    deployment: ClientDeployment | null;
  } | null>(null);
  const [attachmentsEntry, setAttachmentsEntry] = useState<LedgerEntry | null>(null);

  const [confirm, setConfirm] = useState<
    | { kind: "reverse"; entry: LedgerEntry }
    | { kind: "contact"; contact: ClientContact }
    | { kind: "deployment"; deployment: ClientDeployment }
    | null
  >(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const fetchClient = useCallback(async () => {
    try {
      setFetching(true);
      setError(null);
      const res = await fetch(`/api/clients/${clientId}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load client");

      setClient(json.data.client);
      setBalance(json.data.balance);
      setContacts(json.data.contacts ?? []);
      setDeployments(json.data.deployments ?? []);
      setFleetMix(json.data.fleet_mix ?? {});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setFetching(false);
    }
  }, [clientId]);

  const fetchEntries = useCallback(async () => {
    try {
      setEntriesFetching(true);
      const params = new URLSearchParams({
        page: String(entriesPage),
        page_size: String(entriesPageSize),
      });
      const res = await fetch(`/api/clients/${clientId}/entries?${params}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load statement");

      setEntries(json.data.data ?? []);
      setEntriesTotal(json.data.total ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setEntriesFetching(false);
    }
  }, [clientId, entriesPage, entriesPageSize]);

  useEffect(() => {
    if (!authLoading) void fetchClient();
  }, [authLoading, fetchClient]);

  useEffect(() => {
    if (!authLoading) void fetchEntries();
  }, [authLoading, fetchEntries]);

  /** Any money change alters the balance as well as the list it happened in. */
  const refreshAll = () => {
    void fetchClient();
    void fetchEntries();
  };

  const handleConfirm = async () => {
    if (!confirm) return;
    setConfirmLoading(true);
    setConfirmError(null);

    try {
      let res: Response;
      if (confirm.kind === "reverse") {
        res = await fetch(
          `/api/clients/${clientId}/entries/${confirm.entry.id}/reverse`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
          },
        );
      } else if (confirm.kind === "contact") {
        res = await fetch(
          `/api/clients/${clientId}/contacts?contact_id=${confirm.contact.id}`,
          { method: "DELETE" },
        );
      } else {
        res = await fetch(
          `/api/clients/${clientId}/deployments?deployment_id=${confirm.deployment.id}`,
          { method: "DELETE" },
        );
      }

      if (!res.ok) {
        const json = await res.json();
        setConfirmError(json.error || "Failed");
        return;
      }

      setConfirm(null);
      refreshAll();
    } catch {
      setConfirmError("Network error");
    } finally {
      setConfirmLoading(false);
    }
  };

  if (authLoading || (fetching && !client)) {
    return <PageSkeleton variant="admin" />;
  }

  if (error && !client) {
    return (
      <ErrorState title="Couldn't load client" description={error} onRetry={fetchClient} />
    );
  }

  if (!client) return null;

  const outstanding = Number(balance?.outstanding ?? 0);
  const advance = Number(balance?.advance_amount ?? 0);
  const fleetSummary = describeFleetMix(fleetMix);
  // A refresh after a save keeps the page on screen, so the figures are dimmed
  // while they are known to be stale rather than silently standing still.
  const refreshing = fetching;

  const entryColumns: ColumnDef<LedgerEntry>[] = [
    { key: "date", header: "Date", cell: (entry) => formatDate(entry.entry_date) },
    {
      key: "type",
      header: "Type",
      mobile: "subtitle",
      cell: (entry) => (
        <Badge variant={entry.direction === "CREDIT" ? "secondary" : "outline"}>
          {entry.entry_type}
        </Badge>
      ),
    },
    {
      key: "description",
      header: "Description",
      cell: (entry) => (
        <Stack>
          <Text>{entry.description ?? "—"}</Text>
          <Text2>
            {[
              entry.invoice_no && `Inv ${entry.invoice_no}`,
              entry.period_month && formatMonth(entry.period_month),
              entry.reference,
              entry.payment_method,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Text2>
        </Stack>
      ),
    },
    {
      key: "debit",
      header: "Debit",
      mobile: "trailing",
      align: "right",
      cell: (entry) =>
        entry.direction === "DEBIT" ? (
          <Money value={entry.amount} />
        ) : (
          <Text3>—</Text3>
        ),
    },
    {
      key: "credit",
      header: "Credit",
      mobile: "trailing",
      align: "right",
      cell: (entry) =>
        entry.direction === "CREDIT" ? (
          <Money value={entry.amount} tone="positive" />
        ) : (
          <Text3>—</Text3>
        ),
    },
    {
      key: "balance",
      header: "Balance",
      align: "right",
      cell: (entry) => (
        <Text4>
          <Money value={entry.running_balance} />
        </Text4>
      ),
    },
    {
      key: "proof",
      header: "",
      align: "right",
      cell: (entry) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setAttachmentsEntry(entry)}
          aria-label="Payment proof"
        >
          <StyledFileTextIcon size={14} $entryAttachmentCount={Boolean(entry.attachment_count > 0)} />
          {entry.attachment_count > 0 && entry.attachment_count}
        </Button>
      ),
    },
    ...(canManage
      ? [
          {
            key: "action",
            header: "",
            align: "right" as const,
            // Reversals can't be reversed, nor can anything already undone.
            cell: (entry: LedgerEntry) =>
              !entry.is_reversed && !entry.is_reversal ? (
                <Row>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirm({ kind: "reverse", entry })}
                    aria-label="Reverse entry"
                  >
                    <UndoIcon size={14} />
                  </Button>
                </Row>
              ) : null,
          },
        ]
      : []),
  ];

  const confirmCopy = () => {
    if (!confirm) return { title: "", description: "" };
    if (confirm.kind === "reverse") {
      return {
        title: "Reverse Entry",
        description: `This cancels ${formatCurrency(confirm.entry.amount)} dated ${formatDate(confirm.entry.entry_date)}. Both the original and the correction stay on the statement, so it still reconciles.`,
      };
    }
    if (confirm.kind === "contact") {
      return {
        title: "Remove Contact",
        description: `Remove ${confirm.contact.name} from this client's contacts?`,
      };
    }
    return {
      title: "Remove Vehicle",
      description: "Remove this deployment from the client?",
    };
  };

  // An individual has no separate points of contact — they are their own
  // contact — so the Contacts tab only makes sense for a company.
  const isIndividual = client.party_kind === "INDIVIDUAL";
  const tabs = isIndividual ? ALL_TABS.filter((t) => t.key !== "contacts") : ALL_TABS;
  const effectiveTab = isIndividual && activeTab === "contacts" ? "statement" : activeTab;

  return (
    <Box2>
      <PageHeader
        backHref="/admin/clients"
        backLabel="Back to clients"
        title={client.name}
        badge={
          <>
            <Badge variant="outline">{client.client_type}</Badge>
            {!client.is_active && <Badge variant="secondary">Inactive</Badge>}
          </>
        }
        description={
          [
            client.location,
            client.gst_number && `GST ${client.gst_number}`,
            fleetSummary,
            client.bank_accounts
              ? `Pays into ${formatBankAccountLabel(client.bank_accounts, client.bank_accounts.entities?.name)}`
              : null,
          ]
            .filter(Boolean)
            .join(" · ") || "No details recorded yet."
        }
        actions={
          canManage ? (
            <>
              <Button disabled={!client.is_active} title={client.is_active ? undefined : "This client is inactive. Mark it active to add entries."} onClick={() => setLedgerModal("BILL")}>
                <StyledPlusIcon size={16} />
                Add Bill
              </Button>
              <Button variant="outline" disabled={!client.is_active} title={client.is_active ? undefined : "This client is inactive. Mark it active to add entries."} onClick={() => setLedgerModal("PAYMENT")}>
                <StyledReceiptIcon size={16} />
                Record Payment
              </Button>
            </>
          ) : undefined
        }
      />

      <Grid
        $refreshing={Boolean(refreshing)}
      >
        <StatCard
          title={advance > 0 ? "Advance Held" : "Outstanding"}
          value={<Money value={advance > 0 ? advance : outstanding} />}
          icon={advance > 0 ? <CheckCircleIcon size={18} /> : <HandCoinsIcon size={18} />}
          tone={advance > 0 ? "positive" : outstanding > 0 ? "critical" : "neutral"}
        />
        <StatCard
          title="Total Billed"
          value={<Money value={balance?.total_billed ?? 0} />}
          icon={<ReceiptIcon size={18} />}
        />
        <StatCard
          title="Total Received"
          value={<Money value={balance?.total_paid ?? 0} />}
          icon={<CheckCircleIcon size={18} />}
          tone="positive"
        />
      </Grid>

      <Box3 className="ss-panel">
        <Box4>
          <Tabs
            idPrefix="client-detail"
            items={tabs}
            value={effectiveTab}
            onValueChange={setActiveTab}
          />
        </Box4>

        <Box5
          role="tabpanel"
          id={`client-detail-panel-${effectiveTab}`}
          aria-labelledby={`client-detail-tab-${effectiveTab}`}
        >
          {error && (
            <Box6>
              {error}
            </Box6>
          )}

          {effectiveTab === "statement" ? (
            <LoadingOverlay busy={entriesFetching}>
              {/* The empty state waits for the fetch to settle, so a freshly
                  added bill never flashes "nothing here yet" on its way in. */}
              {!entriesFetching && entries.length === 0 ? (
              <EmptyState
                title="Nothing on the statement yet"
                description="Add a bill or record a payment to start this client's account."
                actionLabel={canManage && client.is_active ? "Add Bill" : undefined}
                onAction={canManage && client.is_active ? () => setLedgerModal("BILL") : undefined}
                icon={ReceiptIcon}
              />
            ) : (
              <>
                <DataTable
                  columns={entryColumns}
                  data={entries}
                  rowKey={(entry) => entry.id}
                  showActions={false}
                  rowCss={(entry) =>
                    entry.is_reversed
                      ? css`
                          text-decoration-line: line-through;
                          opacity: 50%;
                        `
                      : undefined
                  }
                  mobileLayout="timeline"
                />

                <Pagination
                  page={entriesPage}
                  totalCount={entriesTotal}
                  pageSize={entriesPageSize}
                  loading={entriesFetching}
                  onPageChange={setEntriesPage}
                  onPageSizeChange={(size) => {
                    setEntriesPageSize(size);
                    setEntriesPage(1);
                  }}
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
                >
                  <StyledPlusIcon size={16} />
                  Add Contact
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
                <Grid2>
                  {contacts.map((contact) => (
                    <Box8 key={contact.id}>
                      <Row2>
                        <Box9>
                          <Row3>
                            <Text5>
                              {contact.name}
                            </Text5>
                            {contact.is_primary && (
                              <Badge variant="secondary">Primary</Badge>
                            )}
                          </Row3>
                          <Box10>
                            {[contact.role, contact.designation]
                              .filter(Boolean)
                              .join(" · ") || "—"}
                          </Box10>
                        </Box9>
                        {canManage && (
                          <Row4>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setContactModal({ contact })}
                              aria-label={`Edit ${contact.name}`}
                            >
                              <PencilIcon size={14} />
                            </Button>
                            <StyledButton
                              size="sm"
                              variant="outline"
                              onClick={() => setConfirm({ kind: "contact", contact })}
                              aria-label={`Remove ${contact.name}`}
                            >
                              <Trash2Icon size={14} />
                            </StyledButton>
                          </Row4>
                        )}
                      </Row2>

                      <Row5>
                        {contact.phone && (
                          <StyledAnchor
                            href={`tel:${contact.phone}`}
                          >
                            {contact.phone}
                          </StyledAnchor>
                        )}
                        {contact.alt_phone && <Text>{contact.alt_phone}</Text>}
                        {contact.email && (
                          <StyledAnchor2
                            href={`mailto:${contact.email}`}
                          >
                            {contact.email}
                          </StyledAnchor2>
                        )}
                      </Row5>
                    </Box8>
                  ))}
                </Grid2>
              )}
              </LoadingOverlay>
            </Box7>
          ) : (
            <Box7>
              <Row6>
                {fleetSummary ? (
                  <Paragraph2>
                    <Text3>Running here: </Text3>
                    <Text5>{fleetSummary}</Text5>
                  </Paragraph2>
                ) : (
                  <Text />
                )}
                {canManage && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeploymentModal({ deployment: null })}
                  >
                    <StyledPlusIcon size={16} />
                    Add Vehicle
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
                <Grid2>
                  {deployments.map((deployment) => (
                    <Box11
                      key={deployment.id}
                      $deploymentIsActive={Boolean(deployment.is_active)}
                    >
                      <Row2>
                        <Box9>
                          <Row7>
                            <Text5>
                              {deployment.vehicles?.vehicle_number ??
                                `${deployment.quantity} × ${describeDeployment(deployment).split(" · ")[0]}`}
                            </Text5>
                            {!deployment.vehicle_id && (
                              <Badge variant="outline">Not in fleet</Badge>
                            )}
                            {!deployment.is_active && (
                              <Badge variant="secondary">Ended</Badge>
                            )}
                          </Row7>
                          <Box10>
                            {describeDeployment(deployment)}
                          </Box10>
                        </Box9>
                        {canManage && (
                          <Row4>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setDeploymentModal({ deployment })}
                              aria-label="Edit deployment"
                            >
                              <PencilIcon size={14} />
                            </Button>
                            <StyledButton
                              size="sm"
                              variant="outline"
                              onClick={() => setConfirm({ kind: "deployment", deployment })}
                              aria-label="Remove deployment"
                            >
                              <Trash2Icon size={14} />
                            </StyledButton>
                          </Row4>
                        )}
                      </Row2>

                      <Row5>
                        {deployment.monthly_rate != null && (
                          <Text>{formatCurrency(deployment.monthly_rate)}/month</Text>
                        )}
                        {deployment.start_date && (
                          <Text>from {formatDate(deployment.start_date)}</Text>
                        )}
                        {deployment.end_date && (
                          <Text>to {formatDate(deployment.end_date)}</Text>
                        )}
                      </Row5>
                    </Box11>
                  ))}
                </Grid2>
              )}
              </LoadingOverlay>
            </Box7>
          )}
        </Box5>
      </Box3>

      {ledgerModal && (
        <LedgerEntryModal
          isOpen
          clientId={clientId}
          kind={ledgerModal}
          outstanding={outstanding}
          onClose={() => setLedgerModal(null)}
          onSuccess={refreshAll}
        />
      )}

      {contactModal && (
        <ContactModal
          isOpen
          clientId={clientId}
          contactToEdit={contactModal.contact}
          onClose={() => setContactModal(null)}
          onSuccess={() => void fetchClient()}
        />
      )}

      {deploymentModal && (
        <DeploymentModal
          isOpen
          clientId={clientId}
          deploymentToEdit={deploymentModal.deployment}
          onClose={() => setDeploymentModal(null)}
          onSuccess={() => void fetchClient()}
        />
      )}

      {attachmentsEntry && (
        <Modal
          open
          onOpenChange={(open) => {
            if (open) return;
            setAttachmentsEntry(null);
            // The row's attachment_count badge only refreshes with the list.
            void fetchEntries();
          }}
        >

          <StyledModalContent>
            <StyledModalHeader>
              <ModalTitle>Payment Proof</ModalTitle>
              <ModalDescription>
                {attachmentsEntry.entry_type} · {formatDate(attachmentsEntry.entry_date)}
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

      <ConfirmModal
        isOpen={!!confirm}
        onClose={() => {
          setConfirm(null);
          setConfirmError(null);
        }}
        onConfirm={handleConfirm}
        title={confirmCopy().title}
        description={confirmCopy().description}
        confirmText={confirm?.kind === "reverse" ? "Reverse" : "Remove"}
        isLoading={confirmLoading}
        error={confirmError}
      />
    </Box2>
  );
}
