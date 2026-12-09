"use client";

import { HandCoinsIcon } from "@ui/icons";
import { Money } from "@ui/components/money";
import { ListRow } from "@ui/mobile/listRow";
import { formatDate } from "@/lib/format";
import type { Funding } from "./loansPage.types";
import { fundingDue, rateWords } from "./loanPhoneRow.utils";

const ICON_TONE = { bad: "danger", warn: "warning", neutral: "primary", done: "neutral" } as const;

/**
 * One private funding in the phone list: who, at what rate since when, and on
 * the right the principal still out with whether interest is waiting.
 */
export function FundingMobileCard({ funding }: { funding: Funding }) {
  const lent = funding.direction === "LENT";
  const due = fundingDue(funding);
  const rate = rateWords(funding.current_rate, funding.interest_mode);
  const name = lent ? (funding.counterparty?.name ?? "Money lent") : (funding.lenders?.name ?? "Private funding");
  return (
    <ListRow
      variant="bare"
      testId={`funding-card-${funding.id}`}
      icon={<HandCoinsIcon size={20} />}
      tone={ICON_TONE[due.tone]}
      title={name}
      lines={[
        [rate, `since ${formatDate(funding.start_date)}`].filter(Boolean).join(" · "),
        !lent && funding.borrower ? `for ${funding.borrower.name}` : null,
      ]}
      amount={<Money value={funding.computed?.principal_outstanding ?? 0} />}
      badge={{ label: due.label, variant: due.variant }}
    />
  );
}
