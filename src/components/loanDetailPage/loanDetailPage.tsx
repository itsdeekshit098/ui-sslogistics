"use client";

import { labelFromCode } from "@/lib/format";
import { css } from "styled-components";
import React, { useState } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { useChangeData } from "@/hooks/useChangeData";
import { useSavedToast } from "@/hooks/useSavedToast";
import { lazyModal } from "@/lib/lazyModal";
import { TruncatedText } from "@ui/components/truncatedText";
import { CheckCircleIcon, ReceiptIcon, HandCoinsIcon, AlertTriangleIcon, BadgeCheckIcon, UndoIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { Button } from "@ui/components/button";
import { Badge } from "@ui/components/badge";
import { Tabs, tabPanelProps } from "@ui/components/tabs";
import { StatCard } from "@ui/patterns/statCard";
import { Skeleton } from "@ui/components/skeleton";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { ErrorState } from "@ui/patterns/errorState";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Money } from "@ui/components/money";
import { DataTable } from "@ui/patterns/dataTable";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { LoanPaymentModal } from "./loanPaymentModal";
import { LoanDetailPhone, LoanDetailPhoneSkeleton } from "./loanDetailPhone";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import {
  getLoanStatusLabel,
  getPaymentTypeLabel,
  type Loan,
  type LoanBalance,
  type LoanInstallment,
  type LoanPayment,
  type PaymentType,
} from "@/components/loansPage/loansPage.types";
import {
  formatBankAccountLabel,
  getMandateTypeLabel,
} from "@/components/bankAccountsPage/bankAccountsPage.types";
import { isOpen, undoPaymentWords } from "./loanDetailPhone.utils";
import { todayInIndia } from "@/lib/dateOnly";
import {
  closingPayment,
  flatRoiFromSchedule,
  INSTALLMENT_STATUS_LABELS,
  installmentStatusVariant,
  progressPercent,
  daysFromToday, relativeDueLabel,
} from "@/components/loansPage/loansPage.utils";
import { formatCurrency, formatDate } from "@/lib/format";
import { Text } from "@ui/components/text";
import { Box } from "@ui/components/box";
import { Box2, Box3, Box5, Box6, Box7, Box8, Grid, Grid2, Grid3, Paragraph2, Row, Row2, Row3, Row4, Row5, Stack, Stack2, Stack3, StyledButton, Text2, Text3, Text4, Text5, Text6, Text7, Text8, Text9, StyledBox4 } from "./loanDetailPage.styled";

const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

const TABS = [
  { key: "schedule", label: "Schedule" },
  { key: "payments", label: "Payments" },
];

/** The Outstanding card's shape while the loan loads. */
function HeroSkeleton() {
  return (
    <Stack3 aria-busy="true">
      <Row3>
        <Row4>
          <HandCoinsIcon size={18} />
        </Row4>
        <Text7>Outstanding</Text7>
      </Row3>
      <Skeleton block width="10rem" height="2.5rem" />
      <Skeleton block width="100%" height="4rem" />
    </Stack3>
  );
}

/**
 * The loan page's shapes while it loads: drawn by the page itself and by the
 * route's loading screen, so a tap on a loan shows them at once.
 */
export function LoanDetailSkeleton() {
  const isMobile = useIsMobile();
  if (isMobile) return <LoanDetailPhoneSkeleton />;
  return (
    <Box2 aria-busy="true">
      <Skeleton block width="14rem" height="2.25rem" />
      <Grid>
        <HeroSkeleton />
        <Grid3>
          <StatCard title="Total Paid" loading value="" icon={<CheckCircleIcon size={18} />} />
          <StatCard title="EMI" loading value="" icon={<ReceiptIcon size={18} />} />
          <StatCard title="Overdue" loading value="" icon={<AlertTriangleIcon size={18} />} />
        </Grid3>
      </Grid>
      <RowsSkeleton />
    </Box2>
  );
}

export function LoanDetailPage({ loanId }: { loanId: number }) {
  const { userRole, loading: authLoading } = useAuth();
  const canManage = isAdminRole(userRole);
  const isMobile = useIsMobile();

  const loanData = useLoadData<{
    loan: Loan;
    balance: LoanBalance;
    installments: LoanInstallment[];
    payments: LoanPayment[];
  }>(authLoading ? null : `/api/loans/${loanId}`, { fallbackError: "Failed to load loan" });
  const loan = loanData.data?.loan ?? null;
  const balance = loanData.data?.balance ?? null;
  const installments = loanData.data?.installments ?? [];
  const payments = loanData.data?.payments ?? [];
  const { loading: fetching, error, reload: fetchLoan } = loanData;
  // Marking an installment waived or bounced; its error shows above the schedule.
  const statusChange = useChangeData();
  const [activeTab, setActiveTab] = useState("schedule");

  const [paymentModal, setPaymentModal] = useState<{
    type: PaymentType;
    installment: LoanInstallment | null;
  } | null>(null);

  const [reverseTarget, setReverseTarget] = useState<LoanPayment | null>(null);
  const reverse = useChangeData();
  const saved = useSavedToast();

  const [statusBusyId, setStatusBusyId] = useState<number | null>(null);

  /** Flags an installment bounced or waived; passing null clears the flag. */
  const setManualStatus = async (
    installment: LoanInstallment,
    status: "WAIVED" | "BOUNCED" | null,
  ) => {
    setStatusBusyId(installment.id);
    const result = await statusChange.send(`/api/loans/${loanId}/payments`, {
      method: "PUT",
      body: { installment_id: installment.id, manual_status: status },
      fallbackError: "Failed to update installment",
    });
    if (result.ok) {
      saved(status === "WAIVED" ? "EMI waived" : status === "BOUNCED" ? "Marked bounced" : "Mark removed");
      fetchLoan();
    }
    setStatusBusyId(null);
  };

  const handleReverse = async () => {
    if (!reverseTarget) return;
    const result = await reverse.send(`/api/loans/${loanId}/payments/${reverseTarget.id}/reverse`, { method: "POST", body: {}, fallbackError: "Failed to reverse" });
    if (!result.ok) return;
    saved(undoReopens ? "Loan is open again" : reverseTarget.payment_type === "CHARGE" ? "Charge undone" : "Payment undone");
    setReverseTarget(null);
    fetchLoan();
  };

  const heroSkeleton = <HeroSkeleton />;

  if (authLoading || (fetching && !loan)) return <LoanDetailSkeleton />;

  if (error && !loan) {
    return <ErrorState title="Couldn't load loan" description={error} onRetry={fetchLoan} />;
  }

  if (!loan || !balance) return null;

  const collateral = loan.vehicles?.vehicle_number ?? loan.collateral_description;
  // Recording a payment refetches the whole loan; the page stays up, so the
  // figures and the schedule say they are being refreshed rather than sitting
  // silently on the pre-payment numbers.
  const refreshing = fetching;
  // A foreclosed loan is settled: its unpaid EMIs have stopped, so nothing on
  // the page reads as late or offers to be paid.
  const foreclosed = loan.status === "FORECLOSED";
  const finalPayment = closingPayment(payments);
  /** Undoing the payment that closed the loan opens it again. */
  const undoReopens = foreclosed && !!reverseTarget && reverseTarget.id === finalPayment?.id;

  const scheduleColumns: ColumnDef<LoanInstallment>[] = [
    {
      key: "no",
      header: "#",
      width: 40,
      // Shown inside the card title on phones instead (see due_date).
      mobile: "hidden",
      cell: (installment) => (
        <Text2>{installment.installment_no}</Text2>
      ),
    },
    {
      key: "due_date",
      header: "Due Date",
      mobile: "title",
      cell: (installment) => {
        const settled = foreclosed || !isOpen(installment);
        return (
          <Stack>
            <Text>
              <Text3>
                #{installment.installment_no} ·{" "}
              </Text3>
              {formatDate(installment.due_date)}
            </Text>
            {!settled && (
              <Text4
                $statusBOUNCED={Boolean(installment.status === "OVERDUE" || installment.status === "BOUNCED")}
              >
                {relativeDueLabel(installment.due_date)}
              </Text4>
            )}
          </Stack>
        );
      },
    },
    {
      key: "amount_due",
      header: "Amount",
      align: "right",
      mobile: "trailing",
      cell: (installment) => <Money value={installment.amount_due} />,
    },
    {
      key: "amount_paid",
      header: "Paid",
      align: "right",
      cell: (installment) =>
        installment.amount_paid > 0 ? (
          <Money value={installment.amount_paid} />
        ) : (
          <Text2>—</Text2>
        ),
    },
    {
      key: "status",
      header: "Status",
      mobile: "subtitle",
      cell: (installment) =>
        foreclosed && isOpen(installment) ? (
          <Badge variant="outline">Stopped</Badge>
        ) : (
          <Badge variant={installmentStatusVariant(installment.status)} dot>
            {INSTALLMENT_STATUS_LABELS[installment.status]}
          </Badge>
        ),
    },
    ...(canManage && !foreclosed
      ? [
          {
            key: "action",
            header: "Action",
            align: "right" as const,
            cell: (installment: LoanInstallment) => {
              const settled =
                installment.status === "PAID" || installment.status === "WAIVED";
              return (
                <Row>
                  {!settled && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={statusBusyId === installment.id}
                      onClick={() => setPaymentModal({ type: "EMI", installment })}
                    >
                      Mark Paid
                    </Button>
                  )}
                  {installment.manual_status ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={statusBusyId === installment.id}
                      onClick={() => setManualStatus(installment, null)}
                    >
                      Clear
                    </Button>
                  ) : (
                    !settled && (
                      <StyledButton
                        size="sm"
                        variant="outline"
                        disabled={statusBusyId === installment.id}
                        onClick={() => setManualStatus(installment, "BOUNCED")}
                      >
                        Bounced
                      </StyledButton>
                    )
                  )}
                </Row>
              );
            },
          },
        ]
      : []),
  ];

  const paymentColumns: ColumnDef<LoanPayment>[] = [
    { key: "date", header: "Date", cell: (payment) => formatDate(payment.paid_on) },
    {
      key: "type",
      header: "Type",
      mobile: "subtitle",
      cell: (payment) => (
        <Stack2>
          <Row2>
            <Text>{getPaymentTypeLabel(payment.payment_type)}</Text>
            {payment.is_reversal && <Badge variant="outline">Reversal</Badge>}
          </Row2>
          {payment.notes && (
            <Text5><TruncatedText text={payment.notes} maxWidth="16rem" /></Text5>
          )}
        </Stack2>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      mobile: "trailing",
      align: "right",
      cell: (payment) => (
        <Text6>
          <Money value={payment.amount} />
        </Text6>
      ),
    },
    {
      key: "reference",
      header: "Reference",
      cell: (payment) => (
        <Text2>
          <TruncatedText text={payment.reference ?? payment.payment_method ?? "—"} maxWidth="14rem" />
        </Text2>
      ),
    },
    ...(canManage
      ? [
          {
            key: "action",
            header: "",
            align: "right" as const,
            // A reversal can't itself be reversed, and neither can
            // something already undone.
            cell: (payment: LoanPayment) =>
              !payment.is_reversed && !payment.is_reversal ? (
                <Row>
                  <Button size="sm" variant="outline" onClick={() => setReverseTarget(payment)} icon={<UndoIcon size={14} />}>
                    Reverse
                  </Button>
                </Row>
              ) : null,
          },
        ]
      : []),
  ];

  const overlays = (
    <>
      {paymentModal && (
        <LoanPaymentModal
          isOpen
          loanId={loanId}
          paymentType={paymentModal.type}
          installment={paymentModal.installment}
          balance={balance}
          onClose={() => setPaymentModal(null)}
          onSuccess={() => void fetchLoan()}
        />
      )}

      <ConfirmModal
        isOpen={!!reverseTarget}
        onClose={() => {
          setReverseTarget(null);
          reverse.clearError();
        }}
        onConfirm={handleReverse}
        title="Reverse Payment"
        description={`This cancels ${formatCurrency(reverseTarget?.amount ?? 0)} recorded on ${formatDate(reverseTarget?.paid_on)}. Both the original and the reversal stay visible in the log.${
          undoReopens
            ? " The loan becomes active again and its unpaid EMIs come back."
            : ""
        }`}
        confirmText="Reverse"
        isLoading={reverse.loading}
        error={reverse.error}
        phone={
          reverseTarget && {
            ...undoPaymentWords(reverseTarget, {
              loan,
              installment: installments.find((i) => i.id === reverseTarget.installment_id) ?? null,
              reopens: undoReopens,
              today: todayInIndia(),
            }),
            icon: <ReceiptIcon size={20} />,
            tone: "success",
          }
        }
      />
    </>
  );

  if (isMobile) {
    return (
      <>
        <LoanDetailPhone
          loan={loan}
          balance={balance}
          installments={installments}
          payments={payments}
          canManage={canManage}
          refreshing={refreshing}
          error={error ?? statusChange.error}
          busyInstallmentId={statusBusyId}
          onPay={(type, installment) => setPaymentModal({ type, installment })}
          onSetStatus={(installment, status) => void setManualStatus(installment, status)}
          onReverse={setReverseTarget}
        />
        {overlays}
      </>
    );
  }

  return (
    <Box2>
      <PageHeader
        backHref="/admin/loans"
        backLabel="Back to loans"
        title={loan.lenders?.name ?? labelFromCode(loan.loan_type)}
        badge={
          <Badge variant={loan.status === "ACTIVE" ? "secondary" : "outline"}>
            {getLoanStatusLabel(loan.status)}
          </Badge>
        }
        description={[
          labelFromCode(loan.loan_type),
          loan.entities ? `in the name of ${loan.entities.name}` : null,
          collateral,
          loan.loan_number ? `Loan No. ${loan.loan_number}` : null,
          loan.disbursed_amount != null && loan.disbursed_amount !== loan.principal_amount
            ? `Disbursed ${formatCurrency(loan.disbursed_amount)} of ${formatCurrency(loan.principal_amount)} principal`
            : null,
          loan.bank_accounts
            ? `Debits from ${formatBankAccountLabel(loan.bank_accounts, loan.bank_accounts.entities?.name)}${
                loan.mandate_type ? ` (${getMandateTypeLabel(loan.mandate_type)})` : ""
              }`
            : null,
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={
          canManage && loan.status === "ACTIVE" ? (
            <>
              <Button
                variant="outline"
                onClick={() => setPaymentModal({ type: "PREPAYMENT", installment: null })}
                icon={<HandCoinsIcon size={16} />}
              >
                Prepayment
              </Button>
              <Button
                variant="outline"
                onClick={() => setPaymentModal({ type: "CHARGE", installment: null })}
                icon={<ReceiptIcon size={16} />}
              >
                Charge
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  setPaymentModal({ type: "FORECLOSURE", installment: null })
                }
                icon={<BadgeCheckIcon size={16} />}
              >
                Foreclose
              </Button>
            </>
          ) : undefined
        }
      />

      <Grid>
        {/* Outstanding is the one number this page exists to communicate —
            it gets a hero treatment with the progress bar folded directly
            in, instead of sitting in a same-size card as "EMI." */}
        {refreshing ? (
          heroSkeleton
        ) : (
          <Stack3>
            <Row3>
              <Row4>
                <HandCoinsIcon size={18} />
              </Row4>
              <Text7>
                {foreclosed ? "Final payment" : "Outstanding"}
              </Text7>
              {loan.outstanding_override != null && !foreclosed && (
                <Badge variant="outline">Overridden</Badge>
              )}
            </Row3>

            <Text8>
              {foreclosed ? (
                finalPayment ? <Money value={finalPayment.amount} /> : "—"
              ) : (
                <Money value={balance.outstanding} />
              )}
            </Text8>

            <Grid2>
              <Stack2>
                <Text5>Principal</Text5>
                <Text9>
                  <Money value={loan.principal_amount} />
                </Text9>
              </Stack2>
              <Stack2>
                <Text5>Total Payable</Text5>
                <Text9>
                  <Money value={balance.total_payable} />
                </Text9>
              </Stack2>
              <Stack2>
                <Text5>Flat ROI</Text5>
                <Text9>
                  {(() => {
                    const roi = flatRoiFromSchedule(
                      loan.principal_amount,
                      balance.total_payable,
                      loan.total_installments,
                    );
                    return roi != null ? `${roi.toFixed(2)}% p.a.` : "—";
                  })()}
                </Text9>
              </Stack2>
            </Grid2>

            <Box>
              <Row5>
                <Text2>
                  {balance.installments_paid} of {loan.total_installments} installments paid
                </Text2>
                <Text2>
                  {foreclosed
                    ? loan.closed_on && `Closed on ${formatDate(loan.closed_on)}`
                    : balance.next_due_date
                    ? `${daysFromToday(balance.next_due_date) < 0 ? "Overdue since" : "Next"} ${formatDate(balance.next_due_date)} (${relativeDueLabel(balance.next_due_date)})`
                    : "Nothing outstanding"}
                </Text2>
              </Row5>
              <Box3>
                <StyledBox4
                  $width={`${progressPercent(balance.installments_paid, loan.total_installments)}%`}
                />
              </Box3>
              {loan.outstanding_override != null && !foreclosed && (
                <Paragraph2>
                  Overridden to match the lender&rsquo;s statement — the calculated
                  figure from the schedule is{" "}
                  <Money value={balance.total_payable - balance.total_paid} />.
                </Paragraph2>
              )}
            </Box>
          </Stack3>
        )}

        <Grid3>
          <StatCard
            loading={refreshing}
            title="Total Paid"
            value={<Money value={balance.total_paid} />}
            icon={<CheckCircleIcon size={18} />}
            tone="positive"
          />
          <StatCard
            loading={refreshing}
            title="EMI"
            value={<Money value={loan.emi_amount} />}
            subtext={`Due day ${loan.emi_day_of_month} of each month`}
            icon={<ReceiptIcon size={18} />}
          />
          <StatCard
            loading={refreshing}
            title="Overdue"
            value={balance.overdue_count > 0 ? balance.overdue_count : "None"}
            subtext={
              balance.overdue_count > 0 ? <Money value={balance.overdue_amount} /> : undefined
            }
            icon={<AlertTriangleIcon size={18} />}
            tone={balance.overdue_count > 0 ? "critical" : "neutral"}
          />
        </Grid3>
      </Grid>

      <Box5 className="ss-panel">
        <Box6>
          <Tabs
            idPrefix="loan-detail"
            divider={false}
            items={TABS.map((tab) => (tab.key === "payments" ? { ...tab, badge: payments.length } : tab))}
            value={activeTab}
            onValueChange={setActiveTab}
          />
        </Box6>

        <Box7
          {...tabPanelProps(activeTab, "loan-detail")}
        >
          {(error ?? statusChange.error) && (
            <Box8>
              {error ?? statusChange.error}
            </Box8>
          )}

          <LoadingOverlay busy={refreshing}>
            {activeTab === "schedule" ? (
              <DataTable
                columns={scheduleColumns}
                data={installments}
                rowKey={(installment) => installment.id}
                showActions={false}
              />
            ) : (
              <DataTable
                columns={paymentColumns}
                data={payments}
                rowKey={(payment) => payment.id}
                showActions={false}
                emptyMessage="No payments recorded yet."
                mobileLayout="timeline"
                rowCss={(payment) =>
                  payment.is_reversed
                    ? css`
                        color: var(--muted-foreground);
                        text-decoration-line: line-through;
                      `
                    : undefined
                }
              />
            )}
          </LoadingOverlay>
        </Box7>
      </Box5>

      {overlays}
    </Box2>
  );
}
