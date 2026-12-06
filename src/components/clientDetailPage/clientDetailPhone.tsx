"use client";

import { FileTextIcon, PlusIcon, WalletIcon } from "@ui/icons";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { Money } from "@ui/components/money";
import { Skeleton } from "@ui/components/skeleton";
import { labelFromCode, formatCurrency } from "@/lib/format";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import type { Client, ClientBalance, LedgerEntry } from "@/components/clientsPage/clientsPage.types";
import {
  Amount,
  ButtonRow,
  Figure,
  Head,
  HeadRow,
  Hint,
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
import { balanceBadge, entryLine, entryTitle, signedAmount } from "./clientDetailPhone.utils";
import { TitleRow } from "./clientDetailPhone.styled";

type ClientProfile = Omit<Client, "balance" | "deployment_mix">;

/**
 * The top of a client's page on a phone: what kind of client and whether they
 * owe money, the name, then one panel with the balance and the two things
 * done most here, adding a bill and recording a payment.
 */
export function ClientDetailPhoneHead({
  client,
  balance,
  sub,
  canManage,
  refreshing,
  onAdd,
}: {
  client: ClientProfile;
  balance: ClientBalance | null;
  sub: string;
  canManage: boolean;
  refreshing: boolean;
  onAdd: (kind: "BILL" | "PAYMENT") => void;
}) {
  const outstanding = Number(balance?.outstanding ?? 0);
  const advance = Number(balance?.advance_amount ?? 0);
  const status = balanceBadge(outstanding, advance);
  const inactiveReason = client.is_active ? undefined : "This client is inactive. Mark it active to add entries.";
  return (
    <>
      <Head>
        <HeadRow>
          <Badge variant="secondary">{labelFromCode(client.client_type)}</Badge>
          <Badge variant={status.variant}>{status.label}</Badge>
          {!client.is_active && <Badge variant="outline">Inactive</Badge>}
        </HeadRow>
        <Name level={2}>{client.name}</Name>
        {sub && <Sub>{sub}</Sub>}
      </Head>
      <LoadingOverlay busy={refreshing}>
        <Panel data-testid="client-balance">
          <Label>{advance > 0 ? "Advance held" : "Outstanding"}</Label>
          <Figure>
            <Money value={advance > 0 ? advance : outstanding} />
          </Figure>
          <Hint>
            {formatCurrency(balance?.total_billed ?? 0)} billed · {formatCurrency(balance?.total_paid ?? 0)} received
          </Hint>
          {canManage && (
            <ButtonRow>
              <Button disabled={!client.is_active} title={inactiveReason} onClick={() => onAdd("BILL")} icon={<PlusIcon size={18} />}>
                Add bill
              </Button>
              <Button variant="outline" disabled={!client.is_active} title={inactiveReason} onClick={() => onAdd("PAYMENT")}>
                Record payment
              </Button>
            </ButtonRow>
          )}
        </Panel>
      </LoadingOverlay>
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
          {entry.is_reversed ? "Reversed" : `Balance ${formatCurrency(entry.running_balance)}`}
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
