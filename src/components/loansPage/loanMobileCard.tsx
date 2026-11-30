"use client";

import { labelFromCode } from "@/lib/format";
import { Building2Icon, TruckIcon } from "@ui/icons";
import { Badge } from "@ui/components/badge";
import { Money } from "@ui/components/money";
import { formatDateCompact } from "@/lib/format";
import { getLoanStatusLabel, type Loan } from "./loansPage.types";
import { progressPercent, relativeDueLabel } from "./loansPage.utils";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { Box2, Box3, Box4, Box5, Box6, Box7, Box8, Row, Row2, Row3, Row4, Text2, Text3, InfoIcon, StyledBox9 } from "./loanMobileCard.styled";

function InfoRow({ icon: Icon, label }: { icon: typeof TruckIcon; label: string }) {
  return (
    <Row>
      <InfoIcon as={Icon} size={13} />
      <Text2>{label}</Text2>
    </Row>
  );
}

/** Phone card for one loan — the Flutter app's LoanCard layout. */
export function LoanMobileCard({ loan }: { loan: Loan }) {
  const { balance } = loan;
  const overdue = balance.overdue_count > 0;
  const collateral = loan.vehicles?.vehicle_number ?? loan.collateral_description ?? "";
  const subtitle = [labelFromCode(loan.loan_type), loan.loan_number, collateral].filter(Boolean).join(" · ");

  return (
    <Box data-testid={`loan-card-${loan.id}`}>
      <Row2>
        <Text3>
          {loan.lenders?.name ?? labelFromCode(loan.loan_type)}
        </Text3>
        <Badge variant={loan.status === "ACTIVE" ? "secondary" : "outline"}>
          {getLoanStatusLabel(loan.status)}
        </Badge>
      </Row2>
      {loan.entities && <InfoRow icon={Building2Icon} label={loan.entities.name} />}
      {subtitle && <InfoRow icon={TruckIcon} label={subtitle} />}

      <Row3>
        <Box2>
          <Box3>Outstanding</Box3>
          <Box4
            $overdue={Boolean(overdue)}
          >
            <Money value={balance.outstanding} />
          </Box4>
        </Box2>
        <Box5>
          <Box6 $overdue={Boolean(overdue)}>
            {overdue ? "Overdue" : "Next EMI"}
          </Box6>
          <Box7
            $overdue={Boolean(overdue)}
          >
            {balance.next_due_date
              ? `${formatDateCompact(balance.next_due_date)} · ${
                  overdue ? `${balance.overdue_count} overdue` : relativeDueLabel(balance.next_due_date)
                }`
              : "Fully paid"}
          </Box7>
        </Box5>
      </Row3>

      <Box8>
        <StyledBox9
          $overdue={Boolean(overdue)}
          $width={`${progressPercent(balance.installments_paid, loan.total_installments)}%`}
        />
      </Box8>
      <Row4>
        <Text>
          {balance.installments_paid}/{loan.total_installments}
          {balance.installments_left > 0 && ` - ${balance.installments_left} rem`}
        </Text>
        {balance.final_due_date && <Text>Last EMI {formatDateCompact(balance.final_due_date)}</Text>}
      </Row4>
    </Box>
  );
}
