"use client";

import { LandmarkIcon } from "@ui/icons";
import { Money } from "@ui/components/money";
import { ListRow } from "@ui/mobile/listRow";
import { formatCurrency, labelFromCode } from "@/lib/format";
import { spacedPlate } from "@/components/tripBookingsPage/tripBookingsPhone.utils";
import type { Loan } from "./loansPage.types";
import { loanDue, loanKindLine, type LoanTone } from "./loanPhoneRow.utils";

const ICON_TONE = { bad: "danger", warn: "warning", neutral: "primary", done: "neutral" } as const satisfies Record<LoanTone, string>;
const LINE_TONE = { bad: "danger", warn: "warning", neutral: "muted", done: "muted" } as const satisfies Record<LoanTone, string>;

/**
 * One loan in the phone list: the lender, the plate (or the kind of loan) and
 * the EMI, when the next EMI falls due, and on the right what is still owed
 * with how many EMIs are paid.
 */
export function LoanMobileCard({ loan, today }: { loan: Loan; today: string }) {
  const { balance } = loan;
  const due = loanDue(loan, today);
  const plate = loan.vehicles?.vehicle_number;
  const what = plate ? spacedPlate(plate) : loanKindLine(loan);
  return (
    <ListRow
      variant="bare"
      testId={`loan-card-${loan.id}`}
      icon={<LandmarkIcon size={20} />}
      tone={ICON_TONE[due.tone]}
      title={loan.lenders?.name ?? labelFromCode(loan.loan_type)}
      lines={[
        [what, loan.status === "ACTIVE" && loan.emi_amount ? formatCurrency(loan.emi_amount) : null].filter(Boolean).join(" · "),
        { content: due.label, tone: LINE_TONE[due.tone] },
      ]}
      amount={<Money value={balance.outstanding} />}
      badge={{ label: `${balance.installments_paid} of ${loan.total_installments}`, variant: "secondary" }}
    />
  );
}
