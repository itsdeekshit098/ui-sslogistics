"use client";

import { css } from "styled-components";
import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { CheckCircleIcon, ReceiptIcon, HandCoinsIcon, AlertTriangleIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { Button } from "@ui/components/button";
import { Badge } from "@ui/components/badge";
import { Tabs } from "@ui/components/tabs";
import { StatCard } from "@ui/patterns/statCard";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { ErrorState } from "@ui/patterns/errorState";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Money } from "@ui/components/money";
import { DataTable } from "@ui/patterns/dataTable";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { LoanPaymentModal } from "./loanPaymentModal";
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
import {
  flatRoiFromSchedule,
  INSTALLMENT_STATUS_LABELS,
  installmentStatusVariant,
  progressPercent,
  relativeDueLabel,
} from "@/components/loansPage/loansPage.utils";
import { formatCurrency, formatDate } from "@/lib/format";
import { Text } from "@ui/components/text";
import { Box } from "@ui/components/box";
import { Box2, Box3, Box5, Box6, Box7, Box8, Grid, Grid2, Grid3, Paragraph2, Row, Row2, Row3, Row4, Row5, Stack, Stack2, Stack3, StyledButton, Text2, Text3, Text4, Text5, Text6, Text7, Text8, Text9, StyledBadgeCheckIcon, StyledHandCoinsIcon, StyledReceiptIcon, StyledUndoIcon, StyledBox4 } from "./loanDetailPage.styled";

const ConfirmModal = dynamic(
  () => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal),
  { ssr: false },
);

const TABS = [
  { key: "schedule", label: "Schedule" },
  { key: "payments", label: "Payments" },
];

export function LoanDetailPage({ loanId }: { loanId: number }) {
  const { userRole, loading: authLoading } = useAuth();
  const canManage = isAdminRole(userRole);

  const [loan, setLoan] = useState<Loan | null>(null);
  const [balance, setBalance] = useState<LoanBalance | null>(null);
  const [installments, setInstallments] = useState<LoanInstallment[]>([]);
  const [payments, setPayments] = useState<LoanPayment[]>([]);
  const [activeTab, setActiveTab] = useState("schedule");
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [paymentModal, setPaymentModal] = useState<{
    type: PaymentType;
    installment: LoanInstallment | null;
  } | null>(null);

  const [reverseTarget, setReverseTarget] = useState<LoanPayment | null>(null);
  const [reverseLoading, setReverseLoading] = useState(false);
  const [reverseError, setReverseError] = useState<string | null>(null);

  const [statusBusyId, setStatusBusyId] = useState<number | null>(null);

  const fetchLoan = useCallback(async () => {
    try {
      setFetching(true);
      setError(null);

      const res = await fetch(`/api/loans/${loanId}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load loan");

      setLoan(json.data.loan);
      setBalance(json.data.balance);
      setInstallments(json.data.installments ?? []);
      setPayments(json.data.payments ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setFetching(false);
    }
  }, [loanId]);

  useEffect(() => {
    if (!authLoading) void fetchLoan();
  }, [authLoading, fetchLoan]);

  /** Flags an installment bounced or waived; passing null clears the flag. */
  const setManualStatus = async (
    installment: LoanInstallment,
    status: "WAIVED" | "BOUNCED" | null,
  ) => {
    setStatusBusyId(installment.id);
    try {
      const res = await fetch(`/api/loans/${loanId}/payments`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ installment_id: installment.id, manual_status: status }),
      });
      if (res.ok) await fetchLoan();
      else {
        const json = await res.json();
        setError(json.error || "Failed to update installment");
      }
    } catch {
      setError("Network error");
    } finally {
      setStatusBusyId(null);
    }
  };

  const handleReverse = async () => {
    if (!reverseTarget) return;
    setReverseLoading(true);
    setReverseError(null);
    try {
      const res = await fetch(
        `/api/loans/${loanId}/payments/${reverseTarget.id}/reverse`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        },
      );
      if (!res.ok) {
        const json = await res.json();
        setReverseError(json.error || "Failed to reverse");
        return;
      }
      setReverseTarget(null);
      await fetchLoan();
    } catch {
      setReverseError("Network error");
    } finally {
      setReverseLoading(false);
    }
  };

  if (authLoading || (fetching && !loan)) {
    return <PageSkeleton variant="admin" />;
  }

  if (error && !loan) {
    return <ErrorState title="Couldn't load loan" description={error} onRetry={fetchLoan} />;
  }

  if (!loan || !balance) return null;

  const collateral = loan.vehicles?.vehicle_number ?? loan.collateral_description;
  // Recording a payment refetches the whole loan; the page stays up, so the
  // figures and the schedule say they are being refreshed rather than sitting
  // silently on the pre-payment numbers.
  const refreshing = fetching;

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
        const settled =
          installment.status === "PAID" || installment.status === "WAIVED";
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
      cell: (installment) => (
        <Badge variant={installmentStatusVariant(installment.status)} dot>
          {INSTALLMENT_STATUS_LABELS[installment.status]}
        </Badge>
      ),
    },
    ...(canManage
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
            <Text5>{payment.notes}</Text5>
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
          {payment.reference ?? payment.payment_method ?? "—"}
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
                  <Button size="sm" variant="outline" onClick={() => setReverseTarget(payment)}>
                    <StyledUndoIcon size={14} />
                    Reverse
                  </Button>
                </Row>
              ) : null,
          },
        ]
      : []),
  ];

  return (
    <Box2>
      <PageHeader
        backHref="/admin/loans"
        backLabel="Back to loans"
        title={loan.lenders?.name ?? loan.loan_type}
        badge={
          <Badge variant={loan.status === "ACTIVE" ? "secondary" : "outline"}>
            {getLoanStatusLabel(loan.status)}
          </Badge>
        }
        description={[
          loan.loan_type,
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
              >
                <StyledHandCoinsIcon size={16} />
                Prepayment
              </Button>
              <Button
                variant="outline"
                onClick={() => setPaymentModal({ type: "CHARGE", installment: null })}
              >
                <StyledReceiptIcon size={16} />
                Charge
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  setPaymentModal({ type: "FORECLOSURE", installment: null })
                }
              >
                <StyledBadgeCheckIcon size={16} />
                Foreclose
              </Button>
            </>
          ) : undefined
        }
      />

      <Grid
        $refreshing={Boolean(refreshing)}
      >
        {/* Outstanding is the one number this page exists to communicate —
            it gets a hero treatment with the progress bar folded directly
            in, instead of sitting in a same-size card as "EMI." */}
        <Stack3>
          <Row3>
            <Row4>
              <HandCoinsIcon size={18} />
            </Row4>
            <Text7>
              Outstanding
            </Text7>
            {loan.outstanding_override != null && (
              <Badge variant="outline">Overridden</Badge>
            )}
          </Row3>

          <Text8>
            <Money value={balance.outstanding} />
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
                {balance.next_due_date
                  ? `Next ${formatDate(balance.next_due_date)} (${relativeDueLabel(balance.next_due_date)})`
                  : "Nothing outstanding"}
              </Text2>
            </Row5>
            <Box3>
              <StyledBox4
                $width={`${progressPercent(balance.installments_paid, loan.total_installments)}%`}
              />
            </Box3>
            {loan.outstanding_override != null && (
              <Paragraph2>
                Overridden to match the lender&rsquo;s statement — the calculated
                figure from the schedule is{" "}
                <Money value={balance.total_payable - balance.total_paid} />.
              </Paragraph2>
            )}
          </Box>
        </Stack3>

        <Grid3>
          <StatCard
            title="Total Paid"
            value={<Money value={balance.total_paid} />}
            icon={<CheckCircleIcon size={18} />}
            tone="positive"
          />
          <StatCard
            title="EMI"
            value={<Money value={loan.emi_amount} />}
            subtext={`Due day ${loan.emi_day_of_month} of each month`}
            icon={<ReceiptIcon size={18} />}
          />
          <StatCard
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
            items={TABS}
            value={activeTab}
            onValueChange={setActiveTab}
          />
        </Box6>

        <Box7
          role="tabpanel"
          id={`loan-detail-panel-${activeTab}`}
          aria-labelledby={`loan-detail-tab-${activeTab}`}
        >
          {error && (
            <Box8>
              {error}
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

      {paymentModal && (
        <LoanPaymentModal
          isOpen
          loanId={loanId}
          paymentType={paymentModal.type}
          installment={paymentModal.installment}
          onClose={() => setPaymentModal(null)}
          onSuccess={() => void fetchLoan()}
        />
      )}

      <ConfirmModal
        isOpen={!!reverseTarget}
        onClose={() => {
          setReverseTarget(null);
          setReverseError(null);
        }}
        onConfirm={handleReverse}
        title="Reverse Payment"
        description={`This cancels ${formatCurrency(reverseTarget?.amount ?? 0)} recorded on ${formatDate(reverseTarget?.paid_on)}. Both the original and the reversal stay visible in the log.`}
        confirmText="Reverse"
        isLoading={reverseLoading}
        error={reverseError}
      />
    </Box2>
  );
}
