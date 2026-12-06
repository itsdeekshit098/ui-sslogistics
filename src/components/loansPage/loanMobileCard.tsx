"use client";

import { LandmarkIcon } from "@ui/icons";
import { Badge } from "@ui/components/badge";
import { Money } from "@ui/components/money";
import { NumberPlate } from "@ui/components/numberPlate";
import { labelFromCode } from "@/lib/format";
import type { Loan } from "./loansPage.types";
import { progressPercent } from "./loansPage.utils";
import { loanDue, loanKindLine } from "./loanPhoneRow.utils";
import { Amount, Count, Fill, Lead, Line, Main, Progress, Row, Side, Title, Track } from "./loanMobileCard.styled";

/**
 * One loan in the phone list: the lender, the vehicle's plate (or the kind of
 * loan), how many EMIs are paid, and on the right what is still owed with
 * when the next EMI falls due.
 */
export function LoanMobileCard({ loan, today }: { loan: Loan; today: string }) {
  const { balance } = loan;
  const due = loanDue(loan, today);
  const plate = loan.vehicles?.vehicle_number;

  return (
    <Row data-testid={`loan-card-${loan.id}`}>
      <Lead $tone={due.tone} aria-hidden="true">
        <LandmarkIcon size={20} />
      </Lead>
      <Main>
        <Title>{loan.lenders?.name ?? labelFromCode(loan.loan_type)}</Title>
        {plate ? (
          <Line>
            <NumberPlate>{plate}</NumberPlate>
          </Line>
        ) : (
          <Line>{loanKindLine(loan)}</Line>
        )}
        <Progress>
          <Track>
            <Fill $width={`${progressPercent(balance.installments_paid, loan.total_installments)}%`} />
          </Track>
          <Count>
            {balance.installments_paid} of {loan.total_installments} paid
          </Count>
        </Progress>
      </Main>
      <Side>
        <Amount>
          <Money value={balance.outstanding} />
        </Amount>
        <Badge variant={due.variant}>{due.label}</Badge>
      </Side>
    </Row>
  );
}
