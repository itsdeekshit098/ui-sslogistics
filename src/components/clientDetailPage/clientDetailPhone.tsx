"use client";

import { keepParts } from "@ui/utils/keepParts";
import { AlertTriangleIcon, XCircleIcon, CheckCircleIcon, ClockIcon, FileTextIcon, MoreHorizontalIcon, PencilIcon, PhoneIcon, Trash2Icon, WalletIcon } from "@ui/icons";
import { ActionBar } from "@ui/mobile/actionBar";
import { RecordHero } from "@ui/mobile/recordHero";
import { todayInIndia } from "@/lib/dateOnly";
import { LATE_PAYER_DAYS } from "@/components/clientsPage/clientsPage.utils";
import { Menu } from "@ui/components/menu";
import { PhoneBarButton } from "@ui/components/floatingActionButton";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { Money } from "@ui/components/money";
import { Skeleton } from "@ui/components/skeleton";
import { labelFromCode, formatCurrency } from "@/lib/format";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import type { Client, ClientBalance, ClientContact, LedgerEntry } from "@/components/clientsPage/clientsPage.types";
import {
  Amount,
  Head,
  HeadRow,
  Label,
  Lead,
  Line,
  Main,
  Name,
  Page,
  Panel,
  Row,
  Sub,
  Title,
} from "@/components/phoneDetail";
import { balanceBadge, clientCall, daysSince, entryDate, entryLine, entryTitle, signedAmount } from "./clientDetailPhone.utils";
import { CallButton, HeadWithCall, TitleRow } from "./clientDetailPhone.styled";

type ClientProfile = Omit<Client, "balance" | "deployment_mix">;

/**
 * The top of a client's page on a phone: what kind of client and whether they
 * owe money, the name with a button to call the main contact, then one panel with the balance and the two things
 * done most here, adding a bill and recording a payment.
 */
export function ClientDetailPhoneHead({
  client,
  contacts,
  balance,
  sub,
  canManage,
  refreshing,
  onAdd,
  menu,
}: {
  client: ClientProfile;
  contacts: ClientContact[];
  balance: ClientBalance | null;
  sub: string;
  canManage: boolean;
  refreshing: boolean;
  onAdd: (kind: "BILL" | "PAYMENT") => void;
  /** What "⋯" can do; the page does the work. */
  menu: {
    /** Why the client can't be deleted, from the server; null when they can. */
    deleteBlock: string | null;
    onEdit: () => void;
    onToggleActive: () => void;
    onDelete: () => void;
  };
}) {
  const outstanding = Number(balance?.outstanding ?? 0);
  const advance = Number(balance?.advance_amount ?? 0);
  const status = balanceBadge(outstanding, advance);
  const inactiveReason = client.is_active ? undefined : "This client is inactive. Mark it active to add entries.";
  const call = clientCall(client, contacts);
  const today = todayInIndia();
  const lastPaid = balance?.last_payment_date ?? null;
  const gap = lastPaid ? daysSince(lastPaid, today) : null;
  const late = outstanding > 0.004 && (lastPaid == null || (gap ?? 0) > LATE_PAYER_DAYS);
  return (
    <>
      {canManage && (
        <Menu
          label={client.name}
          description={outstanding > 0.004 ? `Owes ${formatCurrency(outstanding)}` : advance > 0.004 ? `Advance ${formatCurrency(advance)}` : "Settled"}
          trigger={(props) => <PhoneBarButton {...props} label="More actions" icon={<MoreHorizontalIcon size={22} />} testId="client-more" />}
          items={[
            {
              key: "edit",
              label: "Edit details",
              description: "Name, GST, address, bank account",
              icon: <PencilIcon size={20} />,
              onSelect: menu.onEdit,
            },
            client.is_active
              ? {
                  key: "active",
                  label: "Mark not active",
                  description: "No new bills or payments. The statement stays.",
                  icon: <XCircleIcon size={20} />,
                  onSelect: menu.onToggleActive,
                }
              : {
                  key: "active",
                  label: "Mark active",
                  description: "Bills and payments can be added again.",
                  icon: <CheckCircleIcon size={20} />,
                  onSelect: menu.onToggleActive,
                },
            {
              key: "delete",
              label: "Delete client",
              icon: <Trash2Icon size={20} />,
              tone: "danger",
              disabled: menu.deleteBlock !== null,
              disabledReason: menu.deleteBlock ?? undefined,
              onSelect: menu.onDelete,
            },
          ]}
        />
      )}
      <HeadWithCall>
        <Head>
          <Name level={2}>{client.name}</Name>
          <Sub>
            {keepParts([labelFromCode(client.client_type), sub, client.is_active ? null : "not active"].filter(Boolean).join(" · "))}
          </Sub>
        </Head>
        {call && (
          <CallButton href={call.href} aria-label={`Call ${call.name}`} data-testid="client-call">
            <PhoneIcon size={20} />
          </CallButton>
        )}
      </HeadWithCall>
      <LoadingOverlay busy={refreshing}>
        <RecordHero
          testId="client-balance"
          eyebrow={advance > 0.004 ? "Advance they hold with us" : outstanding > 0.004 ? "They owe you" : "Settled"}
          badge={status.variant === "secondary" ? null : <Badge variant={status.variant}>{status.label}</Badge>}
          value={<Money value={advance > 0.004 ? advance : outstanding} />}
          tiles={[
            { id: "billed", value: <Money value={balance?.total_billed ?? 0} />, label: "Billed" },
            { id: "paid", value: <Money value={balance?.total_paid ?? 0} />, label: "Paid" },
          ]}
          note={
            balance
              ? {
                  icon: late ? <AlertTriangleIcon size={16} /> : <ClockIcon size={16} />,
                  content: lastPaid
                    ? `Last paid ${entryDate(lastPaid, today)}${gap != null && gap > 0 ? ` · ${gap === 1 ? "1 day" : `${gap} days`} ago` : ""}`
                    : "No payment yet",
                  tone: late ? "danger" : "plain",
                }
              : null
          }
        />
      </LoadingOverlay>
      {canManage && (
        <ActionBar testId="client-actions">
          <Button variant="secondary" disabled={!client.is_active} title={inactiveReason} onClick={() => onAdd("BILL")}>
            Add bill
          </Button>
          <Button disabled={!client.is_active} title={inactiveReason} onClick={() => onAdd("PAYMENT")}>
            Got payment
          </Button>
        </ActionBar>
      )}
    </>
  );
}

/** One statement line on a phone: bill or payment, the signed amount, when and what for, and the balance after it. */
export function ClientEntryPhoneRow({ entry, today }: { entry: LedgerEntry; today: string }) {
  const credit = entry.direction === "CREDIT";
  return (
    <Row data-testid={`client-entry-${entry.id}`} $struck={entry.is_reversed}>
      <Lead $tone={credit ? "ok" : "done"} aria-hidden="true">
        {credit ? <WalletIcon size={20} /> : <FileTextIcon size={20} />}
      </Lead>
      <Main>
        <TitleRow>
          <Title $struck={entry.is_reversed}>{entryTitle(entry)}</Title>
          <Amount $struck={entry.is_reversed} $positive={credit}>
            {signedAmount(entry)}
          </Amount>
        </TitleRow>
        <Line>{entryLine(entry, today)}</Line>
        <Line>
          {entry.is_reversed ? "Undone" : `Balance ${formatCurrency(entry.running_balance)}`}
          {entry.attachment_count > 0 ? ` · ${entry.attachment_count} ${entry.attachment_count === 1 ? "proof" : "proofs"}` : ""}
        </Line>
      </Main>
    </Row>
  );
}


/** The phone page's shapes while the client loads. */
export function ClientDetailPhoneSkeleton() {
  return (
    <Page aria-busy="true" data-testid="client-phone-skeleton">
      <Head>
        <HeadRow>
          <Skeleton width="4.5rem" height="1.375rem" />
          <Skeleton width="5.5rem" height="1.375rem" />
        </HeadRow>
        <Skeleton block width="13rem" height="1.75rem" />
        <Skeleton block width="9rem" height="1rem" />
      </Head>
      <Panel>
        <Label>Outstanding</Label>
        <Skeleton block width="9rem" height="1.875rem" />
        <Skeleton block width="13rem" height="0.875rem" />
      </Panel>
      <RowsSkeleton rows={4} />
    </Page>
  );
}
