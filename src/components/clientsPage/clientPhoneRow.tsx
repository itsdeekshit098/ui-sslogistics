"use client";

import { Building2Icon, UserIcon } from "@ui/icons";
import { Money } from "@ui/components/money";
import { ListRow } from "@ui/mobile/listRow";
import type { Client } from "./clientsPage.types";
import { clientPaymentLine, describeFleetMix } from "./clientsPage.utils";

/** One client in the phone list: where they are, when they last paid, and what they owe (or "Settled"). */
export function ClientPhoneRow({ client, today }: { client: Client; today: string }) {
  const { outstanding, advance_amount: advance } = client.balance;
  const owes = outstanding > 0.004;
  const held = advance > 0.004;
  const person = client.party_kind === "INDIVIDUAL";
  return (
    <ListRow
      variant="bare"
      testId={`client-row-${client.id}`}
      icon={person ? <UserIcon size={20} /> : <Building2Icon size={20} />}
      tone={client.is_active ? "violet" : "neutral"}
      title={client.name}
      lines={[
        [client.location?.trim(), describeFleetMix(client.deployment_mix ?? {}) || (person ? "person" : null), client.is_active ? null : "not active"].filter(Boolean).join(" · "),
        clientPaymentLine(client, today),
      ]}
      amount={owes ? <Money value={outstanding} /> : held ? <><Money value={advance} /> advance</> : "Settled"}
      amountTone={owes ? (clientPaymentLine(client, today).tone === "danger" ? "danger" : undefined) : "success"}
    />
  );
}
