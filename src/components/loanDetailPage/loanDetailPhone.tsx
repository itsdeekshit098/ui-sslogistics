"use client";

import { ledgerNote } from "@/lib/confirmWords";
import { useState } from "react";
import { AlertTriangleIcon, BadgeCheckIcon, CalendarIcon, CheckCircleIcon, CheckIcon, ClockIcon, HandCoinsIcon, MoreHorizontalIcon, ReceiptIcon, UndoIcon, XCircleIcon } from "@ui/icons";
import { Button } from "@ui/components/button";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { ActionBar } from "@ui/mobile/actionBar";
import { FactList } from "@ui/mobile/factList";
import { ListRow } from "@ui/mobile/listRow";
import { RecordHero } from "@ui/mobile/recordHero";
import { SectionCard } from "@ui/mobile/sectionCard";
import { spacedPlate } from "@/components/tripBookingsPage/tripBookingsPhone.utils";
import { Struck } from "./loanDetailPhone.styled";
import { Badge } from "@ui/components/badge";
import { Box } from "@ui/components/box";
import { PhoneBarButton } from "@ui/components/floatingActionButton";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { Menu } from "@ui/components/menu";
import { Money } from "@ui/components/money";
import { Skeleton } from "@ui/components/skeleton";
import { tabPanelProps } from "@ui/components/tabs";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import { DataTable } from "@ui/patterns/dataTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { formatCurrency, formatDate, formatDayMonth, formatMonth, labelFromCode } from "@/lib/format";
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
  closingPayment,
  flatRoiFromSchedule,
  INSTALLMENT_STATUS_LABELS,
  installmentStatusVariant,
  progressPercent,
} from "@/components/loansPage/loansPage.utils";
import { loanKindLine } from "@/components/loansPage/loanPhoneRow.utils";
import { installmentKind, installmentLine, interestText, isOpen, ordinal, overdueNote, undoNoun, type InstallmentLookKind } from "./loanDetailPhone.utils";
import {
  ErrorText,
  FactLabel,
  Facts,
  Head,
  HeadRow,
  Label,
  Page,
  Panel,
  ShowPaid,
  TabBody,
  Track,
} from "@/components/phoneDetail";

const LOOK: Record<InstallmentLookKind, { icon: React.ReactNode; tone: "danger" | "success" | "warning" | "neutral"; lineTone: "danger" | "muted" | "warning" }> = {
  late: { icon: <AlertTriangleIcon size={20} />, tone: "danger", lineTone: "danger" },
  paid: { icon: <CheckIcon size={20} />, tone: "success", lineTone: "muted" },
  partial: { icon: <CheckIcon size={20} />, tone: "warning", lineTone: "warning" },
  upcoming: { icon: <CalendarIcon size={20} />, tone: "neutral", lineTone: "muted" },
  off: { icon: <CheckIcon size={20} />, tone: "neutral", lineTone: "muted" },
};

function installmentLook(i: LoanInstallment) {
  return LOOK[installmentKind(i)];
}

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
  // Settled with the lender: the unpaid EMIs have stopped, so none is late or payable.
  const foreclosed = loan.status === "FORECLOSED";
  const finalPayment = closingPayment(payments);
  const plate = loan.vehicles?.vehicle_number;
  const note = overdueNote(balance, installments, today);
  const nextOpen = installments.find(isOpen) ?? null;
  const open = installments.filter(isOpen);
  const settled = installments.filter((i) => !isOpen(i));
  const schedule = showPaid ? [...open, ...settled] : open;


  const scheduleColumns: ColumnDef<LoanInstallment>[] = [
    {
      key: "due",
      header: "EMI",
      mobile: "title",
      cell: (i) => `EMI ${i.installment_no} · ${formatDate(i.due_date)}`,
    },
  ];
  const scheduleActions: RowAction<LoanInstallment>[] = canManage && !foreclosed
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
          label: (p) => `Undo ${undoNoun(p)}`,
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

      <LoadingOverlay busy={refreshing}>
        <RecordHero
          testId="loan-outstanding"
          eyebrow={[plate ? labelFromCode(loan.loan_type) : loanKindLine(loan), loan.loan_number].filter(Boolean).join(" · ")}
          badge={
            balance.overdue_count > 0 ? (
              <Badge variant="destructive-subtle">{balance.overdue_count} overdue</Badge>
            ) : (
              <Badge variant={active ? "success-subtle" : "secondary"}>{getLoanStatusLabel(loan.status)}</Badge>
            )
          }
          title={loan.lenders?.name ?? labelFromCode(loan.loan_type)}
          subtitle={[plate ? spacedPlate(plate) : null, loan.entities?.name].filter(Boolean).join(" · ") || null}
          tiles={foreclosed ? [
            { id: "final", value: finalPayment ? <Money value={finalPayment.amount} /> : "—", label: "Final payment" },
            { id: "closed", value: loan.closed_on ? formatDate(loan.closed_on) : "—", label: "Closed on" },
          ] : [
            { id: "left", value: <Money value={balance.outstanding} />, label: loan.outstanding_override != null ? "Left to pay (as the lender says)" : "Left to pay" },
            { id: "emi", value: <Money value={loan.emi_amount} />, label: `EMI on the ${ordinal(loan.emi_day_of_month)}` },
          ]}
          note={
            note
              ? { icon: <AlertTriangleIcon size={16} />, content: `${note.title} ${note.detail}`.trim(), tone: "danger" }
              : loan.bank_accounts
                ? {
                    icon: <ClockIcon size={16} />,
                    content: `${loan.mandate_type ? getMandateTypeLabel(loan.mandate_type) : "Debit"} from ${formatBankAccountLabel(loan.bank_accounts, loan.bank_accounts.entities?.name)}`,
                    tone: "plain",
                  }
                : null
          }
          progress={{
            percent: progressPercent(balance.installments_paid, loan.total_installments),
            start: `${balance.installments_paid} of ${loan.total_installments} EMIs paid`,
            end: balance.final_due_date && !foreclosed ? `Ends ${formatMonth(balance.final_due_date.slice(0, 7))}` : null,
          }}
        />
      </LoadingOverlay>

      <SectionCard>
        <FactList
          items={[
            { id: "principal", label: "Principal", value: <Money value={loan.principal_amount} /> },
            { id: "payable", label: "Total payable", value: <Money value={balance.total_payable} /> },
            {
              id: "interest",
              label: "Interest",
              value: interestText(flatRoiFromSchedule(loan.principal_amount, balance.total_payable, loan.total_installments)),
            },
            ...(loan.disbursed_amount != null && loan.disbursed_amount !== loan.principal_amount
              ? [{ id: "disbursed", label: "Disbursed", value: <Money value={loan.disbursed_amount} /> }]
              : []),
            ...(loan.outstanding_override != null && !foreclosed
              ? [{ id: "schedule", label: "The schedule says", value: <Money value={balance.total_payable - balance.total_paid} /> }]
              : []),
          ]}
        />
      </SectionCard>

      <SegmentedControl
        aria-label="Show"
        idPrefix="loan-phone-tab"
        fullWidth
        items={[
          { key: "schedule", label: "Schedule" },
          { key: "payments", label: "Payments", count: payments.length || undefined },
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
                const stopped = foreclosed && isOpen(i);
                const look = stopped ? LOOK.upcoming : installmentLook(i);
                const line = i.status === "PENDING" || (stopped && i.status !== "PARTIAL") ? null : installmentLine(i, today);
                return (
                  <ListRow
                    variant="bare"
                    testId={`installment-${i.installment_no}`}
                    icon={look.icon}
                    tone={look.tone}
                    title={`EMI ${i.installment_no} · ${formatDayMonth(i.due_date)}`}
                    lines={[
                      line ? { content: line, tone: look.lineTone } : null,
                      i.status === "PAID" || stopped ? null : formatCurrency(i.amount_remaining > 0 ? i.amount_remaining : i.amount_due),
                    ]}
                    amount={i.status === "PAID" || i.status === "PARTIAL" ? <Money value={i.amount_paid} /> : undefined}
                    badge={stopped ? { label: "Stopped", variant: "outline" } : { label: i.status === "PENDING" ? "Upcoming" : INSTALLMENT_STATUS_LABELS[i.status], variant: i.status === "PENDING" ? "secondary" : installmentStatusVariant(i.status) }}
                  />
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
                <ListRow
                  variant="bare"
                  testId={`payment-${p.id}`}
                  icon={p.is_reversal || p.is_reversed ? <UndoIcon size={20} /> : <ReceiptIcon size={20} />}
                  tone={p.is_reversed || p.is_reversal ? "neutral" : "success"}
                  title={getPaymentTypeLabel(p.payment_type)}
                  lines={[
                    [formatDayMonth(p.paid_on), p.reference ?? p.payment_method].filter(Boolean).join(" · "),
                    ledgerNote(p.notes) ? { content: ledgerNote(p.notes), clamp: true } : null,
                  ]}
                  amount={p.is_reversed ? <Struck><Money value={p.amount} /></Struck> : <Money value={p.amount} />}
                  badge={p.is_reversal ? { label: "Correction", variant: "outline" } : p.is_reversed ? { label: "Undone", variant: "secondary" } : null}
                />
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

      {canManage && active && (
        <ActionBar
          testId="loan-actions"
          summary={nextOpen ? <Money value={nextOpen.amount_remaining > 0 ? nextOpen.amount_remaining : nextOpen.amount_due} /> : null}
          detail={nextOpen ? `EMI ${nextOpen.installment_no} · ${formatDayMonth(nextOpen.due_date)}` : null}
        >
          <Button onClick={() => onPay("EMI", nextOpen)} data-testid="loan-record-payment">
            Record payment
          </Button>
        </ActionBar>
      )}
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
