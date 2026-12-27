"use client";

import { useState } from "react";
import { DeskPage, FieldStack, StatGrid } from "@/components/desktopParts";
import { formatBankAccountLabel, getMandateTypeLabel } from "@/components/bankAccountsPage/bankAccountsPage.types";
import { Fill, MoreRow, Progress, Quiet, Track } from "@/components/loansPage/loansDesktop.styled";
import { loanStatusLabel } from "@/components/loansPage/loansDesktop";
import { lateWords, loanTypeWords } from "@/components/loansPage/loansDesktop.utils";
import type { Loan, LoanBalance, LoanInstallment, LoanPayment, PaymentType } from "@/components/loansPage/loansPage.types";
import { closingPayment, flatRoiFromSchedule, progressPercent } from "@/components/loansPage/loansPage.utils";
import { ledgerNote } from "@/lib/confirmWords";
import { formatCurrency, formatDate, formatMonth, paymentMethodLabel } from "@/lib/format";
import { Alert } from "@ui/components/alert";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { Pagination } from "@ui/components/pagination";
import { Skeleton } from "@ui/components/skeleton";
import { TwoLine } from "@ui/components/twoLine";
import { BanIcon, CheckIcon, ChevronDownIcon, FileTextIcon, PencilIcon, ReceiptIcon, Trash2Icon, UndoIcon } from "@ui/icons";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ListBody, ListCard, ListHead, ListPager } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { FigureLines } from "@ui/patterns/recordParts";
import { RowMenu } from "@ui/patterns/rowMenu";
import { StatCard } from "@ui/patterns/statCard";
import { plateText } from "@ui/utils/spacedPlate";
import { emiStatus, emiSub, hasEnded, paymentName, splitSchedule } from "./loanDetailDesktop.utils";
import { interestText, isOpen, ordinal } from "./loanDetailPhone.utils";
import { Big, LateBox, LateTitle, Note, RowButtons, Strip, Struck, TextLink, WithSide, Words } from "./loanDetailDesktop.styled";

/** How many EMIs still to come are shown before the rest are asked for. */
const COMING_SHOWN = 5;
const PAYMENTS_PAGE = 10;

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export interface LoanDetailDesktopProps {
  loan: Loan;
  balance: LoanBalance;
  installments: LoanInstallment[];
  payments: LoanPayment[];
  today: string;
  canManage: boolean;
  refreshing: boolean;
  /** A refresh or a mark that failed. */
  error: string | null;
  /** The list of payments is open in place of the loan. */
  showPayments: boolean;
  busyInstallmentId: number | null;
  onPay: (type: PaymentType, installment: LoanInstallment | null) => void;
  onBounced: (installment: LoanInstallment) => void;
  onClearMark: (installment: LoanInstallment) => void;
  onUndo: (payment: LoanPayment) => void;
  onPapers: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const lenderOf = (loan: Loan) => loan.lenders?.name ?? loanTypeWords(loan.loan_type);

/** One bank loan from 768px: what is late, every EMI, and the figures beside them. An ended loan has its own page. */
export function LoanDetailDesktop(p: LoanDetailDesktopProps) {
  if (p.showPayments) return <LoanPayments {...p} />;
  return hasEnded(p.loan.status) ? <EndedLoan {...p} /> : <RunningLoan {...p} />;
}

function RunningLoan(p: LoanDetailDesktopProps) {
  const { loan, balance, installments, today, canManage } = p;
  const late = splitSchedule(installments).late;
  const first = late[0];
  const running = canManage && loan.status === "ACTIVE";
  const badge = loanStatusLabel(loan.status);
  return (
    <DeskPage aria-busy={p.refreshing}>
      <PageHeader
        backHref="/admin/loans"
        backLabel="Loans"
        title={lenderOf(loan)}
        badge={<Badge variant={badge.variant}>{badge.label}</Badge>}
        description={[
          loanTypeWords(loan.loan_type),
          loan.vehicles ? plateText(loan.vehicles.vehicle_number) : loan.collateral_description,
          loan.entities && `in the name of ${loan.entities.name}`,
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={
          <>
            {running && (
              <>
                <Button variant="outline" onClick={() => p.onPay("PREPAYMENT", null)}>
                  Prepayment
                </Button>
                <Button variant="outline" onClick={() => p.onPay("FORECLOSURE", null)}>
                  Foreclose
                </Button>
              </>
            )}
            <LoanMenu {...p} />
          </>
        }
      />
      {p.error && <Alert tone="danger">{p.error}</Alert>}
      {balance.overdue_count > 0 && first && (
        <LateBox as="section" aria-label="Overdue" data-testid="loan-overdue">
          <Words>
            <LateTitle>{balance.overdue_count === 1 ? "1 EMI is overdue" : `${balance.overdue_count} EMIs are overdue`}</LateTitle>
            <Big>{formatCurrency(balance.overdue_amount)}</Big>
            <Quiet>
              Pay the {monthName(first.due_date)} EMI first. {lateWords(first.due_date, today) === "Due today" ? "It is due today." : `It is ${lateWords(first.due_date, today)}.`}
            </Quiet>
          </Words>
          {canManage && (
            <Button size="lg" onClick={() => p.onPay("EMI", first)} data-testid="loan-pay-first">
              Mark {monthName(first.due_date)} EMI paid
            </Button>
          )}
        </LateBox>
      )}
      <WithSide>
        <ScheduleCard {...p} />
        <Figures {...p} />
      </WithSide>
    </DeskPage>
  );
}

/** "November" */
function monthName(date: string): string {
  return formatMonth(date).split(" ")[0];
}

function LoanMenu({ loan, canManage, onPay, onPapers, onEdit, onDelete }: LoanDetailDesktopProps) {
  return (
    <RowMenu
      name={lenderOf(loan)}
      data-testid="loan-more"
      items={[
        canManage && loan.status === "ACTIVE" && { key: "charge", label: "Add a charge", icon: <ReceiptIcon size={16} />, onSelect: () => onPay("CHARGE", null) },
        { key: "papers", label: "Loan papers", icon: <FileTextIcon size={16} />, onSelect: onPapers },
        canManage && { key: "edit", label: "Edit loan", icon: <PencilIcon size={16} />, onSelect: onEdit },
        canManage && { key: "delete", label: "Delete loan", icon: <Trash2Icon size={16} />, tone: "danger" as const, onSelect: onDelete },
      ]}
    />
  );
}

/** Every EMI: late, then the next ones, with the rest and the paid ones a click away. */
function ScheduleCard(p: LoanDetailDesktopProps & { folded?: boolean }) {
  const { loan, balance, installments, today, canManage, folded = false } = p;
  const [allComing, setAllComing] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const stopped = loan.status === "FORECLOSED";
  const { late, coming, done } = splitSchedule(installments);
  const nextId = coming.find((i) => i.status === "PENDING")?.id;
  const shown = [...late, ...(allComing ? coming : coming.slice(0, COMING_SHOWN))];
  const hidden = coming.length - COMING_SHOWN;

  const actions = (emi: LoanInstallment) => {
    if (!canManage || stopped) return null;
    const busy = p.busyInstallmentId === emi.id;
    const name = `EMI ${emi.installment_no}`;
    if (!isOpen(emi)) {
      return emi.manual_status ? (
        <Button variant="ghost" size="sm" disabled={busy} onClick={() => p.onClearMark(emi)} aria-label={`Remove the mark from ${name}`}>
          Remove mark
        </Button>
      ) : null;
    }
    const isLate = late.includes(emi);
    if (!isLate && emi.status === "PENDING" && emi.id !== nextId) {
      return (
        <RowMenu
          name={name}
          items={[
            { key: "pay", label: "Pay early", icon: <CheckIcon size={16} />, onSelect: () => p.onPay("EMI", emi) },
            { key: "bounced", label: "Mark as bounced", icon: <BanIcon size={16} />, onSelect: () => p.onBounced(emi) },
          ]}
        />
      );
    }
    return (
      <>
        {emi.manual_status ? (
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => p.onClearMark(emi)} aria-label={`${name} did not bounce`}>
            Remove mark
          </Button>
        ) : (
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => p.onBounced(emi)} aria-label={`Mark ${name} as bounced`}>
            Bounced
          </Button>
        )}
        <Button variant="outline" size="sm" disabled={busy} onClick={() => p.onPay("EMI", emi)} aria-label={`${isLate || emi.status === "PARTIAL" ? "Mark" : "Pay"} ${name} ${isLate || emi.status === "PARTIAL" ? "paid" : "early"}`}>
          {isLate || emi.status === "PARTIAL" ? "Mark paid" : "Pay early"}
        </Button>
      </>
    );
  };

  const columns: ColumnDef<LoanInstallment>[] = [
    { key: "no", header: "EMI", width: "9%", cell: (emi) => emi.installment_no },
    {
      key: "due",
      header: "Due",
      width: "27%",
      cell: (emi) => <TwoLine top={formatDate(emi.due_date)} sub={emiSub(emi, today, stopped)} subTone={!stopped && emi.due_date < today && isOpen(emi) ? "danger" : undefined} />,
    },
    { key: "amount", header: "Amount", align: "right", width: "18%", cell: (emi) => formatCurrency(emi.amount_due) },
    {
      key: "status",
      header: "Status",
      width: "20%",
      cell: (emi) => {
        const { label, variant } = emiStatus(emi, { next: emi.id === nextId, stopped });
        return <Badge variant={variant}>{label}</Badge>;
      },
    },
    { key: "actions", header: "", align: "right", width: "26%", cell: (emi) => <RowButtons>{actions(emi)}</RowButtons> },
  ];

  return (
    <ListCard aria-label="EMIs" data-testid="loan-emis">
      <ListHead title="EMIs" action={!folded && <TextLink href={`/admin/loans/${loan.id}?view=payments`}>All payments</TextLink>} />
      <LoadingOverlay busy={p.refreshing}>
        {shown.length > 0 && <ListTable caption="EMIs to pay" columns={columns} data={shown} rowKey={(emi) => String(emi.id)} showActions={false} />}
        {hidden > 0 && (
          <>
            {!allComing && !stopped && balance.final_due_date && <Strip>Then one EMI every month until {formatMonth(balance.final_due_date)}</Strip>}
            <MoreRow type="button" aria-expanded={allComing} onClick={() => setAllComing(!allComing)}>
              <ChevronDownIcon size={18} />
              {allComing ? "Show fewer EMIs" : `Show the other ${count(hidden, "EMI")}${stopped ? "" : " to come"}`}
            </MoreRow>
          </>
        )}
        {done.length > 0 && (
          <>
            <MoreRow type="button" aria-expanded={showDone} onClick={() => setShowDone(!showDone)} data-testid="loan-paid-toggle">
              <ChevronDownIcon size={18} />
              {showDone ? "Hide" : "Show"} paid EMIs, {done.length} done
            </MoreRow>
            {showDone && <ListTable caption="Paid EMIs, newest first" columns={columns} data={done} rowKey={(emi) => String(emi.id)} showActions={false} />}
          </>
        )}
      </LoadingOverlay>
    </ListCard>
  );
}

function interestRate(loan: Loan, balance: LoanBalance): { stated: string | null; flat: string } {
  return {
    stated: loan.interest_rate != null ? `${loan.interest_rate}% a year` : null,
    flat: interestText(flatRoiFromSchedule(loan.principal_amount, balance.total_payable, loan.total_installments)),
  };
}

/** The rest of what is known about the loan, a line each. */
function factLines(loan: Loan, balance: LoanBalance) {
  const rate = interestRate(loan, balance);
  return [
    { label: "Loan taken", value: formatCurrency(loan.principal_amount) },
    loan.disbursed_amount != null && loan.disbursed_amount !== loan.principal_amount && { label: "Amount received", value: formatCurrency(loan.disbursed_amount) },
    loan.processing_fee != null && loan.processing_fee > 0 && { label: "Processing fee", value: formatCurrency(loan.processing_fee) },
    !!rate.stated && { label: "Interest rate", value: rate.stated },
    { label: rate.stated ? "From the EMIs" : "Interest rate", value: rate.flat },
    { label: "EMI", value: `${formatCurrency(loan.emi_amount)}, on the ${ordinal(loan.emi_day_of_month)}` },
    { label: "Given on", value: formatDate(loan.start_date) },
    loan.vehicles && { label: "Vehicle", value: <TextLink href={`/admin/vehicles/${loan.vehicles.id}`}>{plateText(loan.vehicles.vehicle_number)}</TextLink> },
    !!loan.collateral_description && { label: "Other security", value: loan.collateral_description },
    !!loan.loan_number && { label: "Loan number", value: loan.loan_number },
    loan.entities && { label: "In the name of", value: loan.entities.name },
    loan.bank_accounts && { label: "Paid from", value: formatBankAccountLabel(loan.bank_accounts, loan.bank_accounts.entities?.name) },
    !!loan.mandate_type && { label: "Auto debit", value: getMandateTypeLabel(loan.mandate_type) },
  ];
}

function Figures({ loan, balance, refreshing }: LoanDetailDesktopProps) {
  const paid = `${balance.installments_paid} of ${loan.total_installments} paid`;
  return (
    <ListCard aria-label="This loan">
      <ListBody>
        <LoadingOverlay busy={refreshing}>
          <FieldStack>
            <Words>
              <Quiet>Left to pay</Quiet>
              <Big data-testid="loan-left">{formatCurrency(balance.outstanding)}</Big>
            </Words>
            <Progress>
              {paid}
              <Track role="img" aria-label={paid}>
                <Fill $percent={progressPercent(balance.installments_paid, loan.total_installments)} />
              </Track>
            </Progress>
            {loan.outstanding_override != null && (
              <Note>This is the figure the bank gave. From the EMIs it would be {formatCurrency(balance.total_payable - balance.total_paid)}.</Note>
            )}
            <FigureLines
              lines={[
                { label: "Paid so far", value: formatCurrency(balance.total_paid) },
                { label: "Total to pay", value: formatCurrency(balance.total_payable) },
                balance.total_charges > 0 && { label: "Charges", value: formatCurrency(balance.total_charges) },
                ...factLines(loan, balance),
              ]}
            />
            {loan.notes && <Note>{loan.notes}</Note>}
          </FieldStack>
        </LoadingOverlay>
      </ListBody>
    </ListCard>
  );
}

function paymentColumns({ installments, canManage, onUndo, loan }: LoanDetailDesktopProps, final: LoanPayment | null): ColumnDef<LoanPayment>[] {
  return [
    { key: "date", header: "Date", width: "18%", cell: (payment) => formatDate(payment.paid_on) },
    {
      key: "what",
      header: "What",
      width: "34%",
      cell: (payment) => (
        <TwoLine
          strong
          top={
            <Struck $off={payment.is_reversed}>
              {paymentName(payment, installments)}
              {payment.is_reversal ? " · correction" : payment.is_reversed ? " · undone" : ""}
            </Struck>
          }
          sub={ledgerNote(payment.notes)}
        />
      ),
    },
    { key: "amount", header: "Amount", align: "right", width: "18%", cell: (payment) => <Struck $off={payment.is_reversed}>{formatCurrency(payment.amount)}</Struck> },
    { key: "by", header: "Paid by", width: "20%", cell: (payment) => <TwoLine top={payment.payment_method ? paymentMethodLabel(payment.payment_method) : "–"} sub={payment.reference} /> },
    {
      key: "undo",
      header: "",
      align: "right",
      width: "10%",
      cell: (payment) =>
        canManage && !payment.is_reversed && !payment.is_reversal ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onUndo(payment)}
            icon={<UndoIcon size={14} />}
            aria-label={`Undo ${paymentName(payment, installments)} of ${formatDate(payment.paid_on)}${loan.status === "FORECLOSED" && payment.id === final?.id ? " and open the loan again" : ""}`}
          >
            Undo
          </Button>
        ) : null,
    },
  ];
}

function PaymentsTable(p: LoanDetailDesktopProps) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(PAYMENTS_PAGE);
  const pages = Math.max(1, Math.ceil(p.payments.length / size));
  const at = Math.min(page, pages);
  if (p.payments.length === 0) return <EmptyState title="No payments yet" description="Each EMI you mark paid shows here." />;
  return (
    <LoadingOverlay busy={p.refreshing}>
      <ListTable
        caption="Payments, newest first"
        columns={paymentColumns(p, closingPayment(p.payments))}
        data={p.payments.slice((at - 1) * size, at * size)}
        rowKey={(payment) => String(payment.id)}
        showActions={false}
      />
      <ListPager total={p.payments.length}>
        <Pagination page={at} totalCount={p.payments.length} pageSize={size} onPageChange={setPage} onPageSizeChange={setSize} />
      </ListPager>
    </LoadingOverlay>
  );
}

/** Every payment on the loan, newest first, undone ones crossed out. */
function LoanPayments(p: LoanDetailDesktopProps) {
  const { loan, balance, payments, canManage } = p;
  return (
    <DeskPage>
      <PageHeader
        backHref={`/admin/loans/${loan.id}`}
        backLabel="Back to the loan"
        title="Payments"
        description={`${lenderOf(loan)} · ${count(payments.length, "payment")} · ${formatCurrency(balance.total_paid)} paid`}
        actions={
          canManage && loan.status === "ACTIVE" ? (
            <Button variant="outline" onClick={() => p.onPay("PREPAYMENT", null)}>
              Prepayment
            </Button>
          ) : undefined
        }
      />
      {p.error && <Alert tone="danger">{p.error}</Alert>}
      <ListCard data-testid="loan-payments">
        <PaymentsTable {...p} />
      </ListCard>
    </DeskPage>
  );
}

function EndedLoan(p: LoanDetailDesktopProps) {
  const { loan, balance, installments, payments, canManage } = p;
  const [showEmis, setShowEmis] = useState(false);
  const foreclosed = loan.status === "FORECLOSED";
  const badge = loanStatusLabel(loan.status);
  const last = foreclosed ? closingPayment(payments) : (payments.find((x) => !x.is_reversed && !x.is_reversal && x.payment_type !== "CHARGE") ?? null);
  const stopped = installments.filter(isOpen).length;
  return (
    <DeskPage aria-busy={p.refreshing}>
      <PageHeader
        backHref="/admin/loans"
        backLabel="Loans"
        title={lenderOf(loan)}
        badge={<Badge variant={badge.variant}>{badge.label}</Badge>}
        description={[loanTypeWords(loan.loan_type), loan.vehicles ? plateText(loan.vehicles.vehicle_number) : loan.collateral_description, loan.loan_number].filter(Boolean).join(" · ")}
        actions={
          <>
            <Button variant="outline" onClick={p.onPapers} icon={<FileTextIcon size={16} />}>
              Loan papers
            </Button>
            {canManage && <LoanMenu {...p} />}
          </>
        }
      />
      {p.error && <Alert tone="danger">{p.error}</Alert>}
      <StatGrid $columns={3} data-testid="loan-ended">
        <StatCard icon={null} loading={p.refreshing} title={foreclosed ? "Final payment" : "Last payment"} value={last ? formatCurrency(last.amount) : "–"} />
        <StatCard icon={null} loading={p.refreshing} title="Closed on" value={formatDate(loan.closed_on ?? last?.paid_on ?? balance.last_payment_date)} />
        <StatCard icon={null} loading={p.refreshing} title="Left to pay" value={formatCurrency(balance.outstanding)} />
      </StatGrid>
      <WithSide>
        <FieldStack>
          <ListCard aria-label="Payments" data-testid="loan-payments">
            <ListHead title="Payments" />
            <PaymentsTable {...p} />
          </ListCard>
          {showEmis ? (
            <ScheduleCard {...p} folded />
          ) : (
            <ListCard>
              <MoreRow type="button" aria-expanded={false} onClick={() => setShowEmis(true)}>
                <ChevronDownIcon size={18} />
                Show the {count(installments.length, "EMI")}
              </MoreRow>
            </ListCard>
          )}
        </FieldStack>
        <FieldStack>
          <ListCard aria-label="This loan">
            <ListBody>
              <FigureLines
                lines={[
                  { label: "EMIs paid", value: `${balance.installments_paid} of ${loan.total_installments}` },
                  { label: "Paid in all", value: formatCurrency(balance.total_paid) },
                  balance.total_charges > 0 && { label: "Charges", value: formatCurrency(balance.total_charges) },
                  ...factLines(loan, balance),
                ]}
              />
            </ListBody>
          </ListCard>
          {foreclosed && (
            <Note>
              {stopped > 0 && `The ${count(stopped, "EMI")} left ${stopped === 1 ? "was" : "were"} stopped. `}
              {canManage && "Undo the final payment to open the loan again."}
            </Note>
          )}
          {loan.notes && <Note>{loan.notes}</Note>}
        </FieldStack>
      </WithSide>
    </DeskPage>
  );
}

/** The loan page's shapes while it loads. */
export function LoanDetailDesktopSkeleton() {
  return (
    <DeskPage aria-busy="true">
      <PageHeader backHref="/admin/loans" backLabel="Loans" title={<Skeleton width="14rem" height="2rem" />} />
      <WithSide>
        <ListCard>
          <ListHead title="EMIs" />
          <ListBody>
            <Skeleton block width="100%" height="16rem" />
          </ListBody>
        </ListCard>
        <ListCard>
          <ListBody>
            <Skeleton block width="100%" height="16rem" />
          </ListBody>
        </ListCard>
      </WithSide>
    </DeskPage>
  );
}
