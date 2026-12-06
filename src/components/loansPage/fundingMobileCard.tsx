"use client";

import { HandCoinsIcon } from "@ui/icons";
import { Badge } from "@ui/components/badge";
import { Money } from "@ui/components/money";
import { formatDate } from "@/lib/format";
import type { Funding } from "./loansPage.types";
import { fundingDue, rateWords } from "./loanPhoneRow.utils";
import { Amount, Lead, Line, Main, Row, Side, Title } from "./loanMobileCard.styled";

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
    <Row data-testid={`funding-card-${funding.id}`}>
      <Lead $tone={due.tone} aria-hidden="true">
        <HandCoinsIcon size={20} />
      </Lead>
      <Main>
        <Title>{name}</Title>
        <Line>{[rate, `since ${formatDate(funding.start_date)}`].filter(Boolean).join(" · ")}</Line>
        {!lent && funding.borrower && <Line>for {funding.borrower.name}</Line>}
      </Main>
      <Side>
        <Amount>
          <Money value={funding.computed?.principal_outstanding ?? 0} />
        </Amount>
        <Badge variant={due.variant}>{due.label}</Badge>
      </Side>
    </Row>
  );
}
