"use client";

import { DeskPage, StatGrid } from "@/components/desktopParts";
import { formatBankAccountLabel } from "@/components/bankAccountsPage/bankAccountsPage.types";
import { clientKind } from "@/components/clientsPage/clientsDesktop.utils";
import type { Client, ClientBalance, ClientContact, ClientDeployment, LedgerEntry } from "@/components/clientsPage/clientsPage.types";
import { describeDeployment, describeFleetMix } from "@/components/clientsPage/clientsPage.utils";
import { spacedPhone } from "@/components/driversPage/driverPhoneRow.utils";
import { Note, RowButtons, Struck, TextLink } from "@/components/loanDetailPage/loanDetailDesktop.styled";
import { Strong } from "@/components/loansPage/loansDesktop.styled";
import { PhoneCell } from "@/components/techniciansPage/techniciansDesktop.styled";
import { ledgerNote } from "@/lib/confirmWords";
import { formatCurrency, formatDate, formatMonth, paymentMethodLabel } from "@/lib/format";
import { Alert } from "@ui/components/alert";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { CopyButton } from "@ui/components/copyButton";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { Pagination } from "@ui/components/pagination";
import { Skeleton } from "@ui/components/skeleton";
import { Tabs, tabPanelProps } from "@ui/components/tabs";
import { TwoLine } from "@ui/components/twoLine";
import { FileTextIcon, PencilIcon, Trash2Icon, XIcon, CheckIcon } from "@ui/icons";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { ListBar, ListBody, ListCard, ListFoot, ListPager } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RowMenu } from "@ui/patterns/rowMenu";
import { StatCard } from "@ui/patterns/statCard";
import { plateText } from "@ui/utils/spacedPlate";
import { Received } from "./clientDetailDesktop.styled";
import { entryTitle } from "./clientDetailPhone.utils";
import { contactRoleLine } from "./clientTabsPhone.utils";

export interface ClientDetailDesktopProps {
  client: Omit<Client, "balance" | "deployment_mix">;
  balance: ClientBalance | null;
  billCount?: number;
  contacts: ClientContact[];
  deployments: ClientDeployment[];
  fleetMix: Record<string, number>;
  canManage: boolean;
  refreshing: boolean;
  error: string | null;
  statement: {
    entries: LedgerEntry[];
    total: number;
    loading: boolean;
    error: string | null;
    onRetry: () => void;
    page: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
  };
  tab: string;
  onTab: (tab: string) => void;
  onAdd: (kind: "BILL" | "PAYMENT") => void;
  onEdit: () => void;
  onToggleActive: () => void;
  onDelete: () => void;
  onProof: (entry: LedgerEntry) => void;
  onUndo: (entry: LedgerEntry) => void;
  onContact: (contact: ClientContact | null) => void;
  onRemoveContact: (contact: ClientContact) => void;
  onVehicle: (deployment: ClientDeployment | null) => void;
  onRemoveVehicle: (deployment: ClientDeployment) => void;
}

/** What a statement line was for, under its name. */
function entrySub(entry: LedgerEntry): string {
  return [
    entry.period_month && `for ${formatMonth(entry.period_month)}`,
    ledgerNote(entry.description),
    entry.payment_method && paymentMethodLabel(entry.payment_method),
    entry.reference,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** One client from 768px: what they owe, their statement, who to call, and what runs for them. */
export function ClientDetailDesktop(p: ClientDetailDesktopProps) {
  const { client, balance, statement } = p;
  const person = client.party_kind === "INDIVIDUAL";
  const advance = Number(balance?.advance_amount ?? 0);
  const outstanding = Number(balance?.outstanding ?? 0);
  const last = balance?.last_payment_date;
  const canAdd = p.canManage && client.is_active;
  const account = client.bank_accounts;

  const entryColumns: ColumnDef<LedgerEntry>[] = [
    { key: "date", header: "Date", width: "14%", cell: (e) => formatDate(e.entry_date) },
    {
      key: "what",
      header: "What",
      width: "32%",
      cell: (e) => (
        <TwoLine
          top={
            <Struck $off={e.is_reversed}>
              {entryTitle(e)}
              {e.is_reversed ? " · undone" : ""}
            </Struck>
          }
          sub={entrySub(e)}
        />
      ),
    },
    { key: "bill", header: "Bill", align: "right", width: "13%", cell: (e) => (e.direction === "DEBIT" ? <Struck $off={e.is_reversed}>{formatCurrency(e.amount)}</Struck> : "–") },
    { key: "payment", header: "Payment", align: "right", width: "13%", cell: (e) => (e.direction === "CREDIT" ? <Received $off={e.is_reversed}>{formatCurrency(e.amount)}</Received> : "–") },
    { key: "after", header: "Owes after", align: "right", width: "13%", cell: (e) => (e.running_balance < 0 ? <TwoLine align="right" strong top={formatCurrency(-e.running_balance)} sub="paid ahead" /> : <Strong>{formatCurrency(e.running_balance)}</Strong>) },
    {
      key: "proof",
      header: "",
      align: "right",
      width: "7%",
      cell: (e) => (
        <RowButtons>
          <Button variant="ghost" size="sm" icon={<FileTextIcon size={16} />} aria-label={`Bill or payment proof${e.attachment_count > 0 ? `, ${e.attachment_count}` : ""}`} title="Bill or payment proof" onClick={() => p.onProof(e)}>
            {e.attachment_count > 0 ? e.attachment_count : null}
          </Button>
        </RowButtons>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      width: "8%",
      cell: (e) => (
        <RowButtons>
          {p.canManage && !e.is_reversed && !e.is_reversal && (
            <Button variant="ghost" size="sm" onClick={() => p.onUndo(e)}>
              Undo
            </Button>
          )}
        </RowButtons>
      ),
    },
  ];

  const contactColumns: ColumnDef<ClientContact>[] = [
    {
      key: "name",
      header: "Name",
      width: "36%",
      cell: (c) => (
        <TwoLine
          strong
          top={
            <>
              {c.name}{" "}
              {c.is_primary && <Badge variant="info-subtle">Call first</Badge>}
            </>
          }
          sub={contactRoleLine(c)}
        />
      ),
    },
    {
      key: "phone",
      header: "Phone",
      width: "28%",
      cell: (c) =>
        c.phone || c.alt_phone ? (
          <TwoLine
            top={
              <PhoneCell>
                {spacedPhone((c.phone ?? c.alt_phone)!)}
                <CopyButton value={(c.phone ?? c.alt_phone)!} label="Copy number" />
              </PhoneCell>
            }
            sub={c.phone && c.alt_phone ? spacedPhone(c.alt_phone) : undefined}
          />
        ) : (
          "Not added"
        ),
    },
    { key: "email", header: "Email", cell: (c) => (c.email ? <TextLink href={`mailto:${c.email}`}>{c.email}</TextLink> : "Not added") },
  ];
  const vehicleColumns: ColumnDef<ClientDeployment>[] = [
    {
      key: "vehicle",
      header: "Vehicle",
      width: "38%",
      cell: (d) => (
        <TwoLine
          strong
          top={
            <>
              {d.vehicles ? plateText(d.vehicles.vehicle_number) : `${d.quantity} × ${describeDeployment(d).split(" · ")[0]}`}{" "}
              {!d.is_active && <Badge variant="secondary">Ended</Badge>}
            </>
          }
          sub={d.vehicles ? describeDeployment(d) : [describeDeployment(d).split(" · ").slice(1).join(" · "), "not one of our own"].filter(Boolean).join(" · ")}
        />
      ),
    },
    {
      key: "rate",
      header: "For a month",
      align: "right",
      width: "20%",
      cell: (d) => (d.monthly_rate == null ? "Not added" : <TwoLine align="right" top={formatCurrency(d.monthly_rate)} sub={d.quantity > 1 ? "for each" : undefined} />),
    },
    { key: "dates", header: "Dates", cell: (d) => [d.start_date && `From ${formatDate(d.start_date)}`, d.end_date && `${d.start_date ? "to" : "Until"} ${formatDate(d.end_date)}`].filter(Boolean).join(" ") || "Not added" },
  ];
  if (p.canManage) {
    contactColumns.push({
      key: "menu",
      header: "",
      align: "right",
      width: "10%",
      cell: (c) => (
        <RowButtons>
          <RowMenu
            name={c.name}
            items={[
              { key: "edit", label: "Edit contact", icon: <PencilIcon size={16} />, onSelect: () => p.onContact(c) },
              { key: "remove", label: "Remove contact", icon: <Trash2Icon size={16} />, tone: "danger", onSelect: () => p.onRemoveContact(c) },
            ]}
          />
        </RowButtons>
      ),
    });
    vehicleColumns.push({
      key: "menu",
      header: "",
      align: "right",
      width: "10%",
      cell: (d) => (
        <RowButtons>
          <RowMenu
            name={d.vehicles ? plateText(d.vehicles.vehicle_number) : describeDeployment(d)}
            items={[
              { key: "edit", label: "Edit vehicle", icon: <PencilIcon size={16} />, onSelect: () => p.onVehicle(d) },
              { key: "remove", label: "Remove vehicle", icon: <Trash2Icon size={16} />, tone: "danger", onSelect: () => p.onRemoveVehicle(d) },
            ]}
          />
        </RowButtons>
      ),
    });
  }

  const running = describeFleetMix(p.fleetMix);
  const addButton = (label: string, onClick: () => void) => (
    <Button variant="outline" size="sm" onClick={onClick}>
      {label}
    </Button>
  );

  return (
    <DeskPage aria-busy={p.refreshing}>
      <PageHeader
        backHref="/admin/clients"
        backLabel="Clients"
        title={client.name}
        badge={client.is_active ? undefined : <Badge variant="secondary">Not active</Badge>}
        description={[client.location, clientKind(client), client.gst_number && `GST ${client.gst_number}`, person && client.entities?.phone && spacedPhone(client.entities.phone), account && `pays into ${formatBankAccountLabel(account, account.entities?.name)}`]
          .filter(Boolean)
          .join(" · ")}
        actions={
          p.canManage ? (
            <>
              {client.is_active ? (
                <>
                  <Button onClick={() => p.onAdd("BILL")} data-testid="client-add-bill">
                    Add a bill
                  </Button>
                  <Button variant="outline" onClick={() => p.onAdd("PAYMENT")} data-testid="client-add-payment">
                    Record payment
                  </Button>
                </>
              ) : (
                <Button onClick={p.onToggleActive}>Mark active</Button>
              )}
              <RowMenu
                name={client.name}
                data-testid="client-more"
                items={[
                  { key: "edit", label: "Edit client", icon: <PencilIcon size={16} />, onSelect: p.onEdit },
                  { key: "active", label: client.is_active ? "Mark not active" : "Mark active", icon: client.is_active ? <XIcon size={16} /> : <CheckIcon size={16} />, onSelect: p.onToggleActive },
                  { key: "delete", label: "Delete client", icon: <Trash2Icon size={16} />, tone: "danger", onSelect: p.onDelete },
                ]}
              />
            </>
          ) : undefined
        }
      />
      {p.error && <Alert tone="danger">{p.error}</Alert>}
      {!client.is_active && <Alert tone="neutral">The statement stays, but no bill or payment can be added until this client is active again.</Alert>}
      <StatGrid $columns={3} data-testid="client-figures">
        <StatCard icon={null} loading={p.refreshing} title={advance > 0.004 ? "Paid ahead" : "They owe you"} value={formatCurrency(advance > 0.004 ? advance : outstanding)} subtext={advance > 0.004 ? "Received, less billed" : "Billed, less received"} />
        <StatCard
          icon={null}
          loading={p.refreshing}
          title="Billed so far"
          value={formatCurrency(Number(balance?.total_billed ?? 0))}
          subtext={p.billCount === undefined ? undefined : p.billCount === 0 ? "No bills yet" : p.billCount === 1 ? "1 bill" : `${p.billCount} bills`}
        />
        <StatCard icon={null} loading={p.refreshing} title="Received so far" value={formatCurrency(Number(balance?.total_paid ?? 0))} subtext={last ? `last on ${formatDate(last)}` : "No payment yet"} />
      </StatGrid>

      <ListCard>
        <ListBar
          tabs
          tools={
            !p.canManage ? undefined : p.tab === "contacts" && p.contacts.length > 0 ? (
              addButton("Add a contact", () => p.onContact(null))
            ) : p.tab === "vehicles" && p.deployments.length > 0 ? (
              addButton("Add a vehicle", () => p.onVehicle(null))
            ) : undefined
          }
        >
          <Tabs
            idPrefix="client-detail"
            divider={false}
            value={p.tab}
            onValueChange={p.onTab}
            items={[{ key: "statement", label: "Statement" }, ...(person ? [] : [{ key: "contacts", label: "Contacts", badge: p.contacts.length }]), { key: "vehicles", label: "Vehicles", badge: p.deployments.length }]}
          />
        </ListBar>
        <LoadingOverlay busy={p.tab === "statement" ? statement.loading && statement.entries.length > 0 : p.refreshing} {...tabPanelProps(p.tab, "client-detail")}>
          {p.tab === "statement" ? (
            statement.error ? (
              <ErrorState title="The statement did not load" description={statement.error} onRetry={statement.onRetry} retrying={statement.loading} />
            ) : !statement.loading && statement.entries.length === 0 ? (
              <EmptyState title="Nothing billed yet" description="Bills and payments of this client will show here." actionLabel={canAdd ? "Add a bill" : undefined} onAction={() => p.onAdd("BILL")} />
            ) : (
              <>
                <ListTable caption="Statement" columns={entryColumns} data={statement.entries} rowKey={(e) => String(e.id)} loading={statement.loading && statement.entries.length === 0} showActions={false} />
                <ListFoot>Newest first</ListFoot>
                <ListPager total={statement.total}>
                  <Pagination page={statement.page} totalCount={statement.total} pageSize={statement.pageSize} loading={statement.loading} onPageChange={statement.onPageChange} onPageSizeChange={statement.onPageSizeChange} />
                </ListPager>
              </>
            )
          ) : p.tab === "contacts" ? (
            p.contacts.length === 0 ? (
              <EmptyState title="No contacts yet" description="Add the people you call at this company, such as accounts or operations." actionLabel={p.canManage ? "Add a contact" : undefined} onAction={() => p.onContact(null)} />
            ) : (
              <ListTable caption="Contacts" columns={contactColumns} data={p.contacts} rowKey={(c) => String(c.id)} showActions={false} />
            )
          ) : p.deployments.length === 0 ? (
            <EmptyState title="No vehicles yet" description="Add the vehicles that run for this client." actionLabel={p.canManage ? "Add a vehicle" : undefined} onAction={() => p.onVehicle(null)} />
          ) : (
            <>
              <ListTable caption="Vehicles" columns={vehicleColumns} data={p.deployments} rowKey={(d) => String(d.id)} showActions={false} />
              {running && <ListFoot>Running now: {running}</ListFoot>}
            </>
          )}
        </LoadingOverlay>
      </ListCard>
      {(client.address || client.notes) && <Note>{[client.address, client.notes].filter(Boolean).join(" · ")}</Note>}
    </DeskPage>
  );
}

/** The page's shapes while it loads. */
export function ClientDetailDesktopSkeleton() {
  return (
    <DeskPage aria-busy="true">
      <PageHeader backHref="/admin/clients" backLabel="Clients" title={<Skeleton width="14rem" height="2rem" />} />
      <StatGrid $columns={3}>
        <StatCard icon={null} loading title="They owe you" value="" />
        <StatCard icon={null} loading title="Billed so far" value="" />
        <StatCard icon={null} loading title="Received so far" value="" />
      </StatGrid>
      <ListCard>
        <ListBody>
          <Skeleton block width="100%" height="16rem" />
        </ListBody>
      </ListCard>
    </DeskPage>
  );
}
