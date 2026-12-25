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
import { TruncatedText } from "@ui/components/truncatedText";
import { Building2Icon, PencilIcon, Trash2Icon, UndoIcon, ReceiptIcon, HandCoinsIcon, CheckCircleIcon, PhoneIcon, TruckIcon, PlusIcon, UserIcon, FileTextIcon, WalletIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { Button } from "@ui/components/button";
import { Badge } from "@ui/components/badge";
import { Tabs, tabPanelProps } from "@ui/components/tabs";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { StatCard } from "@ui/patterns/statCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Money } from "@ui/components/money";
import { DataTable } from "@ui/patterns/dataTable";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { Pagination } from "@ui/components/pagination";
import { Skeleton } from "@ui/components/skeleton";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { Modal, ModalTitle, ModalDescription } from "@ui/components/modal";
import { AttachmentsPanel } from "@/components/attachmentsPanel";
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
import { describeDeployment, describeFleetMix } from "@/components/clientsPage/clientsPage.utils";
import { ClientContactsPhone, ClientVehiclesPhone } from "./clientTabsPhone";
import { formatBankAccountLabel } from "@/components/bankAccountsPage/bankAccountsPage.types";
import { formatCurrency, formatDate, formatMonth } from "@/lib/format";
import { Text } from "@ui/components/text";
import { Box10, Box11, Box2, Box3, Box4, Box5, Box7, Box8, Box9, Grid, Grid2, Paragraph2, Row, Row2, Row3, Row4, Row5, Row6, Row7, Stack, StyledAnchor, StyledAnchor2, StyledButton, StyledModalBody, StyledModalHeader, Text2, Text3, Text4, Text5, StyledModalContent, StyledFileTextIcon, StyledError } from "./clientDetailPage.styled";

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
  if (isMobile) return <ClientDetailPhoneSkeleton />;
  return (
    <Box2 aria-busy="true">
      <Skeleton block width="14rem" height="2.25rem" />
      <Grid>
        <StatCard title="Outstanding" loading value="" icon={<HandCoinsIcon size={18} />} />
        <StatCard title="Total Billed" loading value="" icon={<ReceiptIcon size={18} />} />
        <StatCard title="Total Received" loading value="" icon={<CheckCircleIcon size={18} />} />
      </Grid>
      <RowsSkeleton />
    </Box2>
  );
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
      saved("Client deleted");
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
    saved(
      confirm.kind === "contact"
        ? "Contact removed"
        : confirm.kind === "deployment"
          ? "Vehicle removed"
          : confirm.entry.direction === "CREDIT"
            ? "Payment undone"
            : "Bill undone",
    );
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
          {labelFromCode(entry.entry_type)}
        </Badge>
      ),
    },
    {
      key: "description",
      header: "Description",
      cell: (entry) => (
        <Stack>
          <Text>
            <TruncatedText text={entry.description || "—"} maxWidth="20rem" />
          </Text>
          <Text2>
            <TruncatedText
              text={[
                entry.invoice_no && `Inv ${entry.invoice_no}`,
                entry.period_month && formatMonth(entry.period_month),
                entry.reference,
                entry.payment_method,
              ]
                .filter(Boolean)
                .join(" · ")}
              maxWidth="20rem"
            />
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
          title="Payment proof"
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
                    title="Reverse entry"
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
    if (!confirm || confirm.kind === "client") return { title: "", description: "" };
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

  return (
    <Box2>
      {isMobile ? (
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
      ) : (
        <>
          <PageHeader
            backHref="/admin/clients"
            backLabel="Back to clients"
            title={client.name}
            badge={
              <>
                <Badge variant="outline">{labelFromCode(client.client_type)}</Badge>
                {!client.is_active && <Badge variant="secondary">Inactive</Badge>}
              </>
            }
            description={details || "No details recorded yet."}
            actions={
              canManage ? (
                <>
                  <Button disabled={!client.is_active} title={client.is_active ? undefined : "This client is inactive. Mark it active to add entries."} onClick={() => setLedgerModal("BILL")} icon={<PlusIcon size={16} />}>
                    Add Bill
                  </Button>
                  <Button variant="outline" disabled={!client.is_active} title={client.is_active ? undefined : "This client is inactive. Mark it active to add entries."} onClick={() => setLedgerModal("PAYMENT")} icon={<ReceiptIcon size={16} />}>
                    Record Payment
                  </Button>
                </>
              ) : undefined
            }
          />

          <Grid>
            <StatCard
              loading={refreshing}
              title={advance > 0 ? "Advance Held" : "Outstanding"}
              value={<Money value={advance > 0 ? advance : outstanding} />}
              icon={advance > 0 ? <CheckCircleIcon size={18} /> : <HandCoinsIcon size={18} />}
              tone={advance > 0 ? "positive" : outstanding > 0 ? "critical" : "neutral"}
            />
            <StatCard
              loading={refreshing}
              title="Total Billed"
              value={<Money value={balance?.total_billed ?? 0} />}
              icon={<ReceiptIcon size={18} />}
            />
            <StatCard
              loading={refreshing}
              title="Total Received"
              value={<Money value={balance?.total_paid ?? 0} />}
              icon={<CheckCircleIcon size={18} />}
              tone="positive"
            />
          </Grid>
        </>
      )}

      <Box3 className="ss-panel">
        <Box4>
          {/* Phones use the pill switch every other record page uses. */}
          {isMobile ? (
            <SegmentedControl
              idPrefix="client-detail"
              fullWidth
              items={tabs.map((t) => ({ key: t.key, label: t.label, count: t.badge }))}
              value={effectiveTab}
              onValueChange={setActiveTab}
            />
          ) : (
            <Tabs
              idPrefix="client-detail"
              divider={false}
              items={tabs}
              value={effectiveTab}
              onValueChange={setActiveTab}
            />
          )}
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
                // A phone has Add bill in the bar at the foot of the page.
                actionLabel={canManage && client.is_active && !isMobile ? "Add Bill" : undefined}
                onAction={canManage && client.is_active && !isMobile ? () => setLedgerModal("BILL") : undefined}
                icon={ReceiptIcon}
              />
            ) : (
              <>
                <DataTable
                  columns={isMobile ? [{ key: "entry", header: "Entry", mobile: "title", cell: (entry) => entryTitle(entry) }] : entryColumns}
                  data={entries}
                  loading={entriesFetching && !entryList.data}
                  rowKey={(entry) => entry.id}
                  showActions={isMobile}
                  rowActions={isMobile ? entryActions : undefined}
                  mobileCard={(entry) => <ClientEntryPhoneRow entry={entry} today={today} />}
                  rowCss={(entry) =>
                    entry.is_reversed
                      ? css`
                          text-decoration-line: line-through;
                          opacity: 50%;
                        `
                      : undefined
                  }
                  mobileLayout={isMobile ? "cards" : "timeline"}
                />
                {isMobile && canManage && (
                  <Hint>Entries can&rsquo;t be edited or deleted. Tap one to undo it.</Hint>
                )}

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
                  icon={<PlusIcon size={16} />}
                >
                  {isMobile ? "Add contact" : "Add Contact"}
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
                isMobile ? (
                  <ClientContactsPhone
                    rows={contacts}
                    canManage={canManage}
                    onEdit={(contact) => setContactModal({ contact })}
                    onRemove={(contact) => setConfirm({ kind: "contact", contact })}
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
                              title={`Edit ${contact.name}`}
                            >
                              <PencilIcon size={14} />
                            </Button>
                            <StyledButton
                              size="sm"
                              variant="outline"
                              onClick={() => setConfirm({ kind: "contact", contact })}
                              aria-label={`Remove ${contact.name}`}
                              title={`Remove ${contact.name}`}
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
                )
              )}
              </LoadingOverlay>
            </Box7>
          ) : (
            <Box7>
              <Row6>
                {/* On a phone the header already lists what runs here. */}
                {fleetSummary && !isMobile ? (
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
                    icon={<PlusIcon size={16} />}
                  >
                    {isMobile ? "Add vehicle" : "Add Vehicle"}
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
                isMobile ? (
                  <ClientVehiclesPhone
                    rows={deployments}
                    canManage={canManage}
                    onEdit={(deployment) => setDeploymentModal({ deployment })}
                    onRemove={(deployment) => setConfirm({ kind: "deployment", deployment })}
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
                              title="Edit deployment"
                            >
                              <PencilIcon size={14} />
                            </Button>
                            <StyledButton
                              size="sm"
                              variant="outline"
                              onClick={() => setConfirm({ kind: "deployment", deployment })}
                              aria-label="Remove deployment"
                              title="Remove deployment"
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
                )
              )}
              </LoadingOverlay>
            </Box7>
          )}
        </Box5>
      </Box3>

      {editing && (
        <ClientModal
          isOpen
          clientToEdit={{ ...client, balance: balance ?? undefined, deployment_mix: fleetMix } as Client}
          onClose={() => setEditing(false)}
          onSuccess={() => fetchClient()}
        />
      )}

      {ledgerModal && (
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
          contactToEdit={contactModal.contact}
          onClose={() => setContactModal(null)}
          onSuccess={() => fetchClient()}
        />
      )}

      {deploymentModal && (
        <DeploymentModal
          isOpen
          clientId={clientId}
          deploymentToEdit={deploymentModal.deployment}
          onClose={() => setDeploymentModal(null)}
          onSuccess={() => fetchClient()}
        />
      )}

      {attachmentsEntry && (
        <Modal
          open
          onOpenChange={(open) => {
            if (open) return;
            setAttachmentsEntry(null);
            // The row's attachment_count badge only refreshes with the list.
            fetchEntries();
          }}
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

      <ConfirmModal
        isOpen={!!confirm}
        onClose={() => {
          setConfirm(null);
          confirmAction.clearError();
        }}
        onConfirm={handleConfirm}
        title={confirmCopy().title}
        description={confirmCopy().description}
        confirmText={confirm?.kind === "reverse" ? "Reverse" : "Remove"}
        isLoading={confirmAction.loading}
        error={confirmAction.error}
        phone={confirmPhone()}
      />
    </Box2>
  );
}
