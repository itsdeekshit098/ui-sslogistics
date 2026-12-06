"use client";

import { useState } from "react";
import { BadgeCheckIcon, CheckCircleIcon, HandCoinsIcon, MoreHorizontalIcon, ReceiptIcon, UndoIcon, XCircleIcon } from "@ui/icons";
import { Alert } from "@ui/components/alert";
import { Badge } from "@ui/components/badge";
import { Box } from "@ui/components/box";
import { FloatingActionButton, PhoneBarButton } from "@ui/components/floatingActionButton";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { Menu } from "@ui/components/menu";
import { Money } from "@ui/components/money";
import { NumberPlate } from "@ui/components/numberPlate";
import { Skeleton } from "@ui/components/skeleton";
import { Tabs, tabPanelProps } from "@ui/components/tabs";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import { DataTable } from "@ui/patterns/dataTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { formatCurrency, formatDate, labelFromCode } from "@/lib/format";
import { todayInIndia } from "@/lib/dateOnly";
import {
  getLoanStatusLabel,
  getPaymentTypeLabel,
  type Loan,
  type LoanBalance,
  type LoanInstallment,
  type LoanPayment,
  type PaymentType,
} from "@/components/loansPage/loansPage.types";
import { formatBankAccountLabel, getMandateTypeLabel } from "@/components/bankAccountsPage/bankAccountsPage.types";
import {
  flatRoiFromSchedule,
  INSTALLMENT_STATUS_LABELS,
  installmentStatusVariant,
  progressPercent,
} from "@/components/loansPage/loansPage.utils";
import { loanKindLine } from "@/components/loansPage/loanPhoneRow.utils";
import { installmentLine, interestText, isOpen, ordinal, overdueNote } from "./loanDetailPhone.utils";
import {
  Amount,
  ErrorText,
  FactLabel,
  Facts,
  FactValue,
  Figure,
  Fill,
  Head,
  HeadRow,
  Hint,
  Label,
  Line,
  Main,
  Name,
  No,
  NoteSpace,
  Page,
  Panel,
  Row,
  ShowPaid,
  Side,
  Sub,
  TabBody,
  Title,
  Track,
} from "@/components/phoneDetail";

export interface LoanDetailPhoneProps {
  loan: Loan;
  balance: LoanBalance;
  installments: LoanInstallment[];
  payments: LoanPayment[];
  canManage: boolean;
  refreshing: boolean;
  error: string | null;
  busyInstallmentId: number | null;
  onPay: (type: PaymentType, installment: LoanInstallment | null) => void;
  onSetStatus: (installment: LoanInstallment, status: "BOUNCED" | null) => void;
  onReverse: (payment: LoanPayment) => void;
}

/**
 * A loan on a phone: what is still owed and whether an EMI is late, the
 * loan's terms, then its schedule and payments. "Record payment" sits in the
 * top bar; prepayment, charge and foreclosure are behind its "⋯". Tapping an
 * EMI or a payment offers what can be done to it.
 */
export function LoanDetailPhone({
  loan,
  balance,
  installments,
  payments,
  canManage,
  refreshing,
  error,
  busyInstallmentId,
  onPay,
  onSetStatus,
  onReverse,
}: LoanDetailPhoneProps) {
  const [tab, setTab] = useState("schedule");
  const [showPaid, setShowPaid] = useState(false);
  const today = todayInIndia();
  const active = loan.status === "ACTIVE";
  const plate = loan.vehicles?.vehicle_number;
  const note = overdueNote(balance, installments, today);
  const nextOpen = installments.find(isOpen) ?? null;
  const open = installments.filter(isOpen);
  const settled = installments.filter((i) => !isOpen(i));
  const schedule = showPaid ? [...open, ...settled] : open;

  const sub = [
    plate ? null : loanKindLine(loan),
    loan.loan_number ? `Loan no. ${loan.loan_number}` : null,
    loan.entities ? `in the name of ${loan.entities.name}` : null,
    loan.disbursed_amount != null && loan.disbursed_amount !== loan.principal_amount
      ? `disbursed ${formatCurrency(loan.disbursed_amount)}`
      : null,
    loan.bank_accounts
      ? `debits from ${formatBankAccountLabel(loan.bank_accounts, loan.bank_accounts.entities?.name)}${
          loan.mandate_type ? ` (${getMandateTypeLabel(loan.mandate_type)})` : ""
        }`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const scheduleColumns: ColumnDef<LoanInstallment>[] = [
    {
      key: "due",
      header: "EMI",
      mobile: "title",
      cell: (i) => `EMI ${i.installment_no} · ${formatDate(i.due_date)}`,
    },
  ];
  const scheduleActions: RowAction<LoanInstallment>[] = canManage
    ? [
        {
          key: "pay",
          label: "Mark paid",
          icon: <CheckCircleIcon size={18} />,
          hidden: (i) => !isOpen(i),
          disabled: (i) => busyInstallmentId === i.id,
          onClick: (i) => onPay("EMI", i),
        },
        {
          key: "bounced",
          label: "Mark bounced",
          icon: <XCircleIcon size={18} />,
          hidden: (i) => !isOpen(i) || !!i.manual_status,
          disabled: (i) => busyInstallmentId === i.id,
          onClick: (i) => onSetStatus(i, "BOUNCED"),
        },
        {
          key: "clear",
          label: (i) => `Clear ${i.manual_status === "WAIVED" ? "waived" : "bounced"}`,
          icon: <UndoIcon size={18} />,
          hidden: (i) => !i.manual_status,
          disabled: (i) => busyInstallmentId === i.id,
          onClick: (i) => onSetStatus(i, null),
        },
      ]
    : [];

  const paymentColumns: ColumnDef<LoanPayment>[] = [
    {
      key: "type",
      header: "Payment",
      mobile: "title",
      cell: (p) => `${getPaymentTypeLabel(p.payment_type)} · ${formatCurrency(p.amount)}`,
    },
  ];
  const paymentActions: RowAction<LoanPayment>[] = canManage
    ? [
        {
          key: "reverse",
          label: "Reverse",
          icon: <UndoIcon size={18} />,
          variant: "danger",
          // A reversal can't itself be reversed, and neither can something already undone.
          hidden: (p) => p.is_reversed || p.is_reversal,
          onClick: onReverse,
        },
      ]
    : [];

  return (
    <Page>
      {canManage && active && (
        <>
          <FloatingActionButton label="Record payment" icon={null} onClick={() => onPay("EMI", nextOpen)} testId="loan-record-payment" />
          <Menu
            label="Loan actions"
            items={[
              { key: "prepay", label: "Prepayment", icon: <HandCoinsIcon size={18} />, onSelect: () => onPay("PREPAYMENT", null) },
              { key: "charge", label: "Charge or penalty", icon: <ReceiptIcon size={18} />, onSelect: () => onPay("CHARGE", null) },
              { key: "foreclose", label: "Foreclose", icon: <BadgeCheckIcon size={18} />, onSelect: () => onPay("FORECLOSURE", null) },
            ]}
            trigger={(props) => <PhoneBarButton {...props} label="More actions" icon={<MoreHorizontalIcon size={22} />} />}
          />
        </>
      )}

      <Head>
        <HeadRow>
          {plate && <NumberPlate>{plate}</NumberPlate>}
          <Badge variant={active ? "success-subtle" : "secondary"}>{getLoanStatusLabel(loan.status)}</Badge>
          {loan.outstanding_override != null && <Badge variant="outline">Overridden</Badge>}
        </HeadRow>
        <Name level={2}>{loan.lenders?.name ?? labelFromCode(loan.loan_type)}</Name>
        {sub && <Sub>{sub}</Sub>}
      </Head>

      <LoadingOverlay busy={refreshing}>
        <Panel data-testid="loan-outstanding">
          <Label>Outstanding</Label>
          <Figure>
            <Money value={balance.outstanding} />
          </Figure>
          <Track>
            <Fill $width={`${progressPercent(balance.installments_paid, loan.total_installments)}%`} />
          </Track>
          <Hint>
            {balance.installments_paid} of {loan.total_installments} EMIs paid
            {balance.final_due_date ? ` · last EMI ${formatDate(balance.final_due_date)}` : ""}
          </Hint>
          {loan.outstanding_override != null && (
            <Hint>
              Set to match the lender&rsquo;s statement; the schedule works out to{" "}
              <Money value={balance.total_payable - balance.total_paid} />.
            </Hint>
          )}
          {note && (
            <NoteSpace>
              <Alert tone="danger" size="sm" title={note.title}>
                {note.detail}
              </Alert>
            </NoteSpace>
          )}
        </Panel>
      </LoadingOverlay>

      <Panel>
        <Facts>
          <Box>
            <FactLabel>Principal</FactLabel>
            <FactValue>
              <Money value={loan.principal_amount} />
            </FactValue>
          </Box>
          <Box>
            <FactLabel>Total payable</FactLabel>
            <FactValue>
              <Money value={balance.total_payable} />
            </FactValue>
          </Box>
          <Box>
            <FactLabel>Interest</FactLabel>
            <FactValue>
              {interestText(flatRoiFromSchedule(loan.principal_amount, balance.total_payable, loan.total_installments))}
            </FactValue>
          </Box>
          <Box>
            <FactLabel>EMI</FactLabel>
            <FactValue>
              <Money value={loan.emi_amount} /> on the {ordinal(loan.emi_day_of_month)}
            </FactValue>
          </Box>
        </Facts>
      </Panel>

      <Tabs
        idPrefix="loan-phone"
        items={[
          { key: "schedule", label: "Schedule" },
          { key: "payments", label: "Payments", badge: payments.length },
        ]}
        value={tab}
        onValueChange={setTab}
      />
      <TabBody {...tabPanelProps(tab, "loan-phone")}>
        {error && <ErrorText role="alert">{error}</ErrorText>}
        <LoadingOverlay busy={refreshing}>
          {tab === "schedule" ? (
            <DataTable
              columns={scheduleColumns}
              data={schedule}
              rowKey={(i) => i.id}
              rowActions={scheduleActions}
              emptyMessage={settled.length > 0 ? "Every EMI is paid." : "No schedule yet."}
              mobileCard={(i) => {
                const line = installmentLine(i, today);
                return (
                  <Row data-testid={`installment-${i.installment_no}`}>
                    <No>#{i.installment_no}</No>
                    <Main>
                      <Title>{formatDate(i.due_date)}</Title>
                      {line && <Line>{line}</Line>}
                    </Main>
                    <Side>
                      <Amount>
                        <Money value={i.amount_due} />
                      </Amount>
                      {/* A wall of blue "Pending" badges would drown the one that is late. */}
                      <Badge variant={i.status === "PENDING" ? "secondary" : installmentStatusVariant(i.status)}>
                        {INSTALLMENT_STATUS_LABELS[i.status]}
                      </Badge>
                    </Side>
                  </Row>
                );
              }}
            />
          ) : (
            <DataTable
              columns={paymentColumns}
              data={payments}
              rowKey={(p) => p.id}
              rowActions={paymentActions}
              emptyMessage="No payments recorded yet."
              mobileCard={(p) => (
                <Row data-testid={`payment-${p.id}`} $struck={p.is_reversed}>
                  <Main>
                    <Title $struck={p.is_reversed}>{getPaymentTypeLabel(p.payment_type)}</Title>
                    <Line>
                      {[formatDate(p.paid_on), p.reference ?? p.payment_method, p.notes].filter(Boolean).join(" · ")}
                    </Line>
                  </Main>
                  <Side>
                    <Amount $struck={p.is_reversed}>
                      <Money value={p.amount} />
                    </Amount>
                    {p.is_reversal && <Badge variant="outline">Reversal</Badge>}
                    {p.is_reversed && <Badge variant="secondary">Reversed</Badge>}
                  </Side>
                </Row>
              )}
            />
          )}
        </LoadingOverlay>
        {tab === "schedule" && settled.length > 0 && (
          <ShowPaid variant="ghost" size="sm" onClick={() => setShowPaid((v) => !v)}>
            {showPaid ? "Hide paid EMIs" : `Show ${settled.length} paid ${settled.length === 1 ? "EMI" : "EMIs"}`}
          </ShowPaid>
        )}
      </TabBody>
    </Page>
  );
}

/** The same shapes as the phone loan page while it loads: heading, outstanding, terms, then rows. */
export function LoanDetailPhoneSkeleton() {
  return (
    <Page aria-busy="true" data-testid="loan-phone-skeleton">
      <Head>
        <HeadRow>
          <Skeleton width="7.5rem" height="1.5rem" />
          <Skeleton width="3.5rem" height="1.375rem" />
        </HeadRow>
        <Skeleton block width="12rem" height="1.75rem" />
        <Skeleton block width="16rem" height="1rem" />
      </Head>
      <Panel>
        <Label>Outstanding</Label>
        <Skeleton block width="9rem" height="1.875rem" />
        <Track />
        <Skeleton block width="13rem" height="0.875rem" />
      </Panel>
      <Panel>
        <Facts>
          {["Principal", "Total payable", "Interest", "EMI"].map((label) => (
            <Box key={label}>
              <FactLabel>{label}</FactLabel>
              <Skeleton block width="6rem" height="1.25rem" />
            </Box>
          ))}
        </Facts>
      </Panel>
      <RowsSkeleton rows={4} />
    </Page>
  );
}
