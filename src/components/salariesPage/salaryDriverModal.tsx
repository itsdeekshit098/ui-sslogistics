"use client";

import { Alert } from "@ui/components/alert";
import { useSavedToast } from "@/hooks/useSavedToast";
import React, { useCallback, useEffect, useState } from "react";
import { ledgerNote } from "@/lib/confirmWords";
import { callApi } from "@/lib/callApi";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { Money } from "@ui/components/money";
import { Modal, ModalBody, ModalDescription, ModalHeader, ModalTitle } from "@ui/components/modal";
import { Spinner } from "@ui/components/spinner";
import { ConfirmModal } from "@ui/patterns/confirmModal";
import { WalletIcon } from "@ui/icons";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { payTypeHelp, undoSalaryEntryWords } from "./salariesPhone.utils";
import { SettleSheet } from "./settleSheet";
import { FormField } from "@ui/components/formField";
import { DatePicker } from "@ui/components/datePicker";
import { MonthPicker } from "@ui/components/monthPicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { NumberInput } from "@ui/components/numberInput";
import { addMonths, todayInIndia } from "@/lib/dateOnly";
import { formatCurrency, formatDate, formatMonth } from "@/lib/format";
import {
  PAY_TYPES,
  SALARY_DESCRIPTION_MAX_LENGTH,
  type CreateSalaryEntryPayload,
  type PayType,
  type SalaryDriverDetail,
  type SalaryEntry,
  type SalaryEntryType,
  type SetPayTypePayload,
  type SettleSalaryPayload,
  type SetSalaryPayload,
  type SetTripCountPayload,
} from "./salariesPage.types";
import { Box2, Box3, Box4, Box5, Box6, Box7, Box8, Box9, Grid, Grid2, Heading2, Paragraph10, Paragraph11, Paragraph12, Paragraph13, Paragraph14, Paragraph2, Paragraph3, Paragraph4, Paragraph5, Paragraph6, Paragraph7, Paragraph8, Paragraph9, Pressable, Row, Row10, Row11, Row12, Row13, Row14, Row15, Row2, Row3, Row4, Row5, Row6, Row7, Row8, Row9, Stack, Stack2, Stack3, StyledAlertTriangleIcon, StyledBadge, StyledButton, StyledButton2, StyledButton3, StyledButton4, StyledDisclosure, StyledList, StyledList2, StyledMoney, StyledMoney2, StyledMoney3, Text10, Text11, Text12, Text13, Text2, Text3, Text4, Text5, Text6, Text7, Text8, Text9, StyledModalContent } from "./salaryDriverModal.styled";

export interface SalaryDriverModalProps {
  /** Null closes the modal. */
  driverId: number | null;
  /** YYYY-MM — the sheet the modal was opened from. */
  month: string;
  onClose: () => void;
  /** Called after any change, so the sheet behind can reload. */
  onChanged: () => void;
}

const ENTRY_LABEL: Record<SalaryEntryType, string> = {
  ADVANCE: "Advance",
  DEDUCTION: "Deduction",
};

async function send(url: string, body: unknown): Promise<string | null> {
  const result = await callApi(url, { method: "POST", body, fallbackError: "Failed to save" });
  return result.ok ? null : result.error;
}

/** A carried-in shortfall is stored as a deduction but is owed to the driver, so it isn't called one. */
const entryLabel = (entry: SalaryEntry) =>
  entry.is_carry_forward && entry.entry_type === "DEDUCTION"
    ? "Owed from last month"
    : ENTRY_LABEL[entry.entry_type];

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <Heading2 level={3}>
    {children}
  </Heading2>
);

const ErrorNote = ({ message }: { message: string | null }) =>
  message ? (
    <Paragraph2 role="alert">
      {message}
    </Paragraph2>
  ) : null;

/**
 * One driver's month: how the pay was arrived at, the salary it starts from,
 * and the advances and deductions taken off it. Every figure is the server's;
 * each change here reloads them rather than adjusting them locally.
 */
const SalaryDriverBody: React.FC<
  Omit<SalaryDriverModalProps, "driverId"> & {
    driverId: number;
    /** A save is in flight anywhere in the modal: everything that changes data is locked. */
    busy: boolean;
    onBusyChange: (busy: boolean) => void;
  }
> = ({ driverId, month, onChanged, busy, onBusyChange }) => {
  const [detail, setDetail] = useState<SalaryDriverDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(
    (signal?: AbortSignal) => {
      return callApi<SalaryDriverDetail>(`/api/driver-salaries/${driverId}?month=${month}`, {
        signal,
        fallbackError: "Failed to load",
      }).then((result) => {
        // Cancelled because the modal closed or moved to another driver.
        if (signal?.aborted) return;
        if (result.ok) {
          setDetail(result.data);
          setLoadError(null);
        } else {
          setLoadError(result.error);
        }
      });
    },
    [driverId, month],
  );

  // The request is cancelled on cleanup, so closing the modal mid-load (or
  // React's dev-mode double mount) never leaves a second one running.
  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const saved = useSavedToast();
  const isMobile = useIsMobile();
  // Every section calls this once the server has accepted its change.
  const afterChange = async (message: string) => {
    saved(message, "Saved");
    await load();
    onChanged();
  };

  if (loadError && !detail) {
    return (
      <ModalBody>
        <Stack>
          <Paragraph2>{loadError}</Paragraph2>
          <Button variant="outline" size="sm" onClick={() => void load()}>
            Try again
          </Button>
        </Stack>
      </ModalBody>
    );
  }

  if (!detail) {
    return (
      <ModalBody>
        <Row>
          <Spinner />
        </Row>
      </ModalBody>
    );
  }

  const { row } = detail;
  const payRate =
    row.pay_type === "PER_TRIP"
      ? row.rate_per_trip != null && `${formatCurrency(row.rate_per_trip)} a trip`
      : row.monthly_salary != null && `${formatCurrency(row.monthly_salary)} a month`;
  const settlementSection = (
    <SettlementSection
      detail={detail}
      driverId={driverId}
      month={month}
      onSaved={afterChange}
      busy={busy}
      onBusyChange={onBusyChange}
    />
  );
  const entriesSection = (
    <EntriesSection
      detail={detail}
      driverId={driverId}
      month={month}
      onSaved={afterChange}
      busy={busy}
      onBusyChange={onBusyChange}
    />
  );

  return (
    <>
      {loadError && (
        <Alert
          tone="danger"
          size="sm"
          action={
            <Button variant="outline" size="sm" onClick={() => void load()}>
              Try again
            </Button>
          }
        >
          These figures may be out of date. {loadError}
        </Alert>
      )}
      <ModalHeader>
        <ModalTitle>{row.name}</ModalTitle>
        <ModalDescription>{isMobile ? [formatMonth(month), payRate].filter(Boolean).join(" · ") : formatMonth(month)}</ModalDescription>
      </ModalHeader>

      <PayHero detail={detail} />

      <ModalBody>
        {/* On a phone the figures and entries come first and the settle
            button closes the sheet, where a thumb reaches it. */}
        <Stack2>
          {!isMobile && settlementSection}
          <PayBreakdown detail={detail} />
          {isMobile && entriesSection}
          <PaySetupSection
            detail={detail}
            driverId={driverId}
            month={month}
            onSaved={afterChange}
            busy={busy}
            onBusyChange={onBusyChange}
          />
          {detail.row.pay_type === "PER_TRIP" && (
            <TripCountSection
              detail={detail}
              driverId={driverId}
              month={month}
              onSaved={afterChange}
              busy={busy}
              onBusyChange={onBusyChange}
            />
          )}
          {!isMobile && entriesSection}
          {isMobile && settlementSection}
        </Stack2>
      </ModalBody>
    </>
  );
};

// ─── The one number that matters, up top ───

function PayHero({ detail }: { detail: SalaryDriverDetail }) {
  const isMobile = useIsMobile();
  const { row, settlement } = detail;
  // Whether there is a figure to show at all — a monthly salary for MONTHLY,
  // or a rate for PER_TRIP. row.monthly_salary alone would always read as
  // "not set" for a PER_TRIP driver, who never has one.
  const hasBasis = row.pay_type === "PER_TRIP" ? row.rate_per_trip != null : row.monthly_salary != null;
  // Entries and rates can't change for a settled month (the API refuses
  // them), but attendance marks are a separate module and still can — a
  // correction there moves row.net_pay without touching the settlement.
  // Compare against net_pay_computed (what the sheet said when settled),
  // never amount_paid — that's deliberately often different (it's the
  // whole point of the carry-forward feature), so comparing against it
  // would flag drift on almost every settlement that ever had a gap.
  const driftedSinceSettled =
    settlement != null && row.net_pay != null && row.net_pay !== settlement.net_pay_computed;

  return (
    <Box2>
      {settlement ? (
        <Paragraph3>
          Settled on {formatDate(settlement.created_at)}
        </Paragraph3>
      ) : null}
      <Paragraph4>
        {settlement ? "Paid" : "Net pay"}
      </Paragraph4>
      <Row2>
        {hasBasis ? (
          <StyledMoney
            value={settlement ? settlement.amount_paid : row.net_pay}
            tone={!settlement && (row.net_pay ?? 0) < 0 ? "negative" : "neutral"}
          />
        ) : (
          <Text2>
            {row.pay_type === "PER_TRIP" ? "Rate not set" : "Salary not set"}
          </Text2>
        )}
        {hasBasis && (
          <StyledBadge variant={settlement ? "success-subtle" : "warning-subtle"}>
            {settlement ? "✓ Paid" : isMobile ? "To pay" : "Unsettled"}
          </StyledBadge>
        )}
      </Row2>
      {driftedSinceSettled && (
        <Row3>
          <StyledAlertTriangleIcon size={13} />
          The figures have changed since this was settled — now computes to{" "}
          <StyledMoney2 value={row.net_pay} />
        </Row3>
      )}
      {detail.is_provisional && (
        <Row3>
          <StyledAlertTriangleIcon size={13} />
          Month isn&apos;t over — absences or advances can still change this
        </Row3>
      )}
    </Box2>
  );
}

// ─── How the figure was arrived at — secondary detail, collapsed once settled ───

function PayBreakdown({ detail }: { detail: SalaryDriverDetail }) {
  const { row, settlement } = detail;
  const isPerTrip = row.pay_type === "PER_TRIP";
  const hasBasis = isPerTrip ? row.rate_per_trip != null : row.monthly_salary != null;

  const line = (label: React.ReactNode, value: React.ReactNode) => (
    <Row4>
      <Text3>{label}</Text3>
      <Text4>{value}</Text4>
    </Row4>
  );

  return (
    <StyledDisclosure className="group" open={!settlement}>
      <Row5>
        How this was calculated
        <Text5>
          ▾
        </Text5>
      </Row5>
      <Box3>
        {isPerTrip ? (
          <>
            {line(
              "Rate per trip",
              row.rate_per_trip != null ? (
                <Money value={row.rate_per_trip} />
              ) : (
                <Text3>Not set</Text3>
              ),
            )}
            {line(
              "Trips this month",
              row.trip_count != null ? (
                row.trip_count
              ) : (
                <Text3>Not entered</Text3>
              ),
            )}
          </>
        ) : (
          <>
            {line(
              "Monthly salary",
              hasBasis ? <Money value={row.monthly_salary} /> : <Text3>Not set</Text3>,
            )}
            {line(
              <>
                Attendance cut
                <Text6>
                  {row.unpaid_days} unpaid {row.unpaid_days === 1 ? "day" : "days"} of{" "}
                  {detail.days_in_month} ({row.absent_days} absent, {row.leave_days} leave)
                </Text6>
              </>,
              hasBasis ? <>− <Money value={row.attendance_cut} /></> : "—",
            )}
          </>
        )}
        {line("Advances", <>− <Money value={row.advances} /></>)}
        {line("Other deductions", <>− <Money value={row.deductions} /></>)}
        {row.owed_from_last_month > 0 &&
          line(
            <>
              Owed from last month
              <Text6>Last month was paid short, so this is added</Text6>
            </>,
            <>+ <Money value={row.owed_from_last_month} /></>,
          )}
        {row.carry_forward_in > 0 &&
          line(
            <Text7>
              Carried from last month
              <Text8>Last month&apos;s overpayment, already counted in advances above</Text8>
            </Text7>,
            <StyledMoney3
              value={row.carry_forward_in}
            />,
          )}
      </Box3>
      {!isPerTrip && (
        <Paragraph5>
          {row.days_present} {row.days_present === 1 ? "day" : "days"} present
          {row.unmarked_days > 0 && (
            <>
              {" · "}
              <Text9>
                {row.unmarked_days} not marked (paid, not cut)
              </Text9>
            </>
          )}
        </Paragraph5>
      )}
    </StyledDisclosure>
  );
}

// ─── Closing out the month: what was actually paid ───

function SettlementSection({
  detail,
  driverId,
  month,
  onSaved,
  busy,
  onBusyChange,
}: {
  detail: SalaryDriverDetail;
  driverId: number;
  month: string;
  onSaved: (message: string) => Promise<void>;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
}) {
  const { row, settlement } = detail;
  const netPay = row.net_pay ?? 0;
  const [open, setOpen] = useState(false);
  // A negative net pay (more advances than salary) can't be "paid"; start from zero.
  const [amount, setAmount] = useState<number | null>(Math.max(netPay, 0));
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmUndo, setConfirmUndo] = useState(false);
  const [undoError, setUndoError] = useState<string | null>(null);
  const isMobile = useIsMobile();

  const startSettling = () => {
    setAmount(Math.max(netPay, 0));
    setNote("");
    setError(null);
    setOpen(true);
  };

  const gap = amount != null ? Math.round((amount - netPay) * 100) / 100 : null;

  const save = async () => {
    if (amount == null || amount < 0) {
      setError("Enter the amount actually paid");
      return;
    }
    setSaving(true);
    onBusyChange(true);
    setError(null);
    const payload: SettleSalaryPayload = {
      period_month: month,
      amount_paid: amount,
      note: note.trim() || null,
    };
    const failure = await send(`/api/driver-salaries/${driverId}/settle`, payload);
    if (failure) {
      setSaving(false);
      onBusyChange(false);
      setError(failure);
      return;
    }
    setOpen(false);
    await onSaved(`${formatMonth(month).split(" ")[0]} paid`);
    setSaving(false);
    onBusyChange(false);
  };

  const undo = async () => {
    if (!settlement) return;
    setSaving(true);
    onBusyChange(true);
    setUndoError(null);
    const result = await callApi(`/api/driver-salaries/${driverId}/settle/${settlement.id}`, {
      method: "DELETE",
      fallbackError: "Failed to undo",
    });
    if (!result.ok) {
      setSaving(false);
      onBusyChange(false);
      setConfirmUndo(false);
      setUndoError(result.error);
      return;
    }
    setConfirmUndo(false);
    await onSaved(`${formatMonth(month).split(" ")[0]} is open again`);
    setSaving(false);
    onBusyChange(false);
  };

  if (settlement) {
    // The hero already shows "Paid ✓" and the amount; this is just the
    // carry-forward explanation (when there is one) and the one way back out.
    if (settlement.carry_forward === 0 && !settlement.note) {
      return (
        <Row6>
          <ErrorNote message={undoError} />
          {confirmUndo ? (
            <Row7>
              <Text10>Undo this settlement?</Text10>
              <Button variant="ghost" size="sm" disabled={busy} onClick={() => setConfirmUndo(false)}>
                Keep
              </Button>
              <StyledButton
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => void undo()}
              >
                {saving ? "Undoing…" : "Undo"}
              </StyledButton>
            </Row7>
          ) : (
            <StyledButton2
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => setConfirmUndo(true)}
            >
              Undo settlement
            </StyledButton2>
          )}
        </Row6>
      );
    }
    return (
      <Box4 forwardedAs="section">
        <Box5
          $settlementCarryForward={Boolean(settlement.carry_forward !== 0)}
        >
          {settlement.carry_forward !== 0 && (
            <Paragraph6>
              {settlement.carry_forward > 0
                ? `Overpaid by ${formatCurrency(Math.abs(settlement.carry_forward))}`
                : `Paid ${formatCurrency(Math.abs(settlement.carry_forward))} short`}
            </Paragraph6>
          )}
          {settlement.carry_forward !== 0 && (
            <Paragraph7>
              {settlement.carry_forward > 0
                ? `Carried forward to ${formatMonth(addMonths(month, 1))} as an advance against next month's pay.`
                : `Added to ${formatMonth(addMonths(month, 1))}'s pay.`}
            </Paragraph7>
          )}
          {settlement.note && (
            <Paragraph8
              $settlementCarryForward={Boolean(settlement.carry_forward !== 0)}
            >
              {settlement.note}
            </Paragraph8>
          )}
        </Box5>
        <ErrorNote message={undoError} />
        <Row6>
          {confirmUndo ? (
            <Row7>
              <Text10>
                Undo this settlement and any carry-forward it created?
              </Text10>
              <Button variant="ghost" size="sm" disabled={busy} onClick={() => setConfirmUndo(false)}>
                Keep
              </Button>
              <StyledButton
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => void undo()}
              >
                {saving ? "Undoing…" : "Undo"}
              </StyledButton>
            </Row7>
          ) : (
            <StyledButton2
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => setConfirmUndo(true)}
            >
              Undo settlement
            </StyledButton2>
          )}
        </Row6>
      </Box4>
    );
  }

  return (
    <Box6 forwardedAs="section">
      {isMobile && (
        <SettleSheet
          open={open}
          driverName={row.name}
          month={month}
          netPay={netPay}
          unmarkedDays={row.pay_type === "PER_TRIP" ? 0 : row.unmarked_days}
          amount={amount}
          onAmountChange={(v) => {
            setAmount(v);
            setError(null);
          }}
          note={note}
          onNoteChange={setNote}
          error={error}
          saving={saving}
          onClose={() => setOpen(false)}
          onSave={() => void save()}
        />
      )}
      {open && !isMobile ? (
        <Box7>
          <Paragraph9>
            Settle {formatMonth(month)}&apos;s pay
          </Paragraph9>
          {/* Unmarked days are paid, not cut, so say so before the money goes out. */}
          {row.pay_type !== "PER_TRIP" && row.unmarked_days > 0 && (
            <Alert tone="warning">
              {row.unmarked_days} {row.unmarked_days === 1 ? "day has" : "days have"} no
              attendance marked. {row.unmarked_days === 1 ? "It is" : "They are"} being paid in
              full. Mark attendance first if the driver was absent.
            </Alert>
          )}
          <FormField label="Amount actually paid (₹)">
            {(control) => (
              <MoneyInput
                {...control}
                min={0}
                autoFocus
                disabled={busy}
                value={amount}
                onValueChange={(v) => {
                  setAmount(v);
                  setError(null);
                }}
              />
            )}
          </FormField>
          {gap != null && gap !== 0 && (
            <Paragraph10
              $gap={Boolean(gap > 0)}
            >
              {gap > 0
                ? `You're paying ${formatCurrency(gap)} more than owed — that will carry forward to ${formatMonth(addMonths(month, 1))} as an advance against next month's pay.`
                : `You're paying ${formatCurrency(Math.abs(gap))} less than owed — that will be added to ${formatMonth(addMonths(month, 1))}'s pay.`}
            </Paragraph10>
          )}
          <FormField label="Note (optional)">
            {(control) => (
              <Input
                {...control}
                maxLength={SALARY_DESCRIPTION_MAX_LENGTH}
                disabled={busy}
                placeholder="e.g. paid full amount in cash"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
          </FormField>
          <ErrorNote message={error} />
          <Row8>
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" disabled={busy} onClick={save}>
              {saving ? "Saving…" : "Confirm paid"}
            </Button>
          </Row8>
        </Box7>
      ) : (
        <>
          <StyledButton3
            disabled={busy || row.net_pay == null || detail.is_provisional}
            onClick={startSettling}
          >
            {isMobile && row.net_pay != null && !detail.is_provisional
              ? `Mark ${formatMonth(month).split(" ")[0]} paid · ${formatCurrency(Math.max(row.net_pay, 0))}`
              : "Mark paid"}
          </StyledButton3>
          <Paragraph11>
            {detail.is_provisional
              ? "You can settle this month once it is over."
              : row.net_pay == null
                ? row.pay_type === "PER_TRIP"
                  ? "Set a rate and enter this month's trips before settling."
                  : "Set a salary before settling this month."
                : "Record what was actually handed over — any gap carries to next month automatically."}
          </Paragraph11>
        </>
      )}
    </Box6>
  );
}

// ─── The salary itself, with its history ───

const PAY_TYPE_LABEL: Record<PayType, string> = {
  MONTHLY: "Monthly salary",
  PER_TRIP: "Per trip",
};

/**
 * How this driver is paid, and the figure that goes with it: a monthly
 * salary, or a rate per trip (with the trip count itself entered separately,
 * in TripCountSection, since it changes every month).
 *
 * Switching pay type is itself a dated change (like a raise or a shift-count
 * change) — it takes effect from a chosen month, so flipping someone to
 * PER_TRIP next month never rewrites how this month or earlier was paid.
 */
function PaySetupSection({
  detail,
  driverId,
  month,
  onSaved,
  busy,
  onBusyChange,
}: {
  detail: SalaryDriverDetail;
  driverId: number;
  month: string;
  onSaved: (message: string) => Promise<void>;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
}) {
  const { row } = detail;
  const isMobile = useIsMobile();
  const [editing, setEditing] = useState(
    row.pay_type === "PER_TRIP" ? row.rate_per_trip == null : row.monthly_salary == null,
  );
  const [payType, setPayType] = useState<PayType>(row.pay_type);
  const [amount, setAmount] = useState<number | null>(() =>
    row.pay_type === "PER_TRIP" ? row.rate_per_trip : row.monthly_salary,
  );
  const [fromMonth, setFromMonth] = useState<string | null>(month);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startEditing = () => {
    setPayType(row.pay_type);
    const current = row.pay_type === "PER_TRIP" ? row.rate_per_trip : row.monthly_salary;
    setAmount(current ?? null);
    setFromMonth(month);
    setError(null);
    setEditing(true);
  };

  const hasAnyBasis = row.pay_type === "PER_TRIP" ? row.rate_per_trip != null : row.monthly_salary != null;

  const save = async () => {
    if (amount == null || amount < 0 || (payType === "PER_TRIP" && amount <= 0)) {
      setError(payType === "PER_TRIP" ? "Enter a rate greater than zero" : "Enter the monthly salary");
      return;
    }
    if (!fromMonth) {
      setError("Choose the month it starts from");
      return;
    }
    // Locked from the click until the sheet behind has reloaded, so a second
    // click can't send it again and nothing else can change the driver
    // half-way through.
    setSaving(true);
    onBusyChange(true);
    setError(null);

    // The pay-type switch and the figure are two separate rows/tables
    // (driver_pay_types vs driver_salary_rates), so a change of type is
    // always sent first — setting a rate for a driver who is still MONTHLY
    // would be refused by the rates route, and vice versa.
    if (payType !== row.pay_type) {
      const typePayload: SetPayTypePayload = {
        pay_type: payType,
        effective_month: fromMonth,
        ...(payType === "PER_TRIP" ? { rate_per_trip: amount } : {}),
      };
      const typeFailure = await send(`/api/driver-salaries/${driverId}/pay-type`, typePayload);
      if (typeFailure) {
        setSaving(false);
        onBusyChange(false);
        setError(typeFailure);
        return;
      }
    }

    // MONTHLY always needs its rate on driver_salary_rates, whether or not
    // the type itself changed — this is also how an existing MONTHLY driver
    // gets a raise. PER_TRIP's rate was already sent above as part of the
    // pay-type row (driver_pay_types.rate_per_trip is the one place it
    // lives), so there is nothing further to save here for PER_TRIP.
    if (payType === "MONTHLY") {
      const salaryPayload: SetSalaryPayload = {
        monthly_salary: amount,
        effective_month: fromMonth,
      };
      const salaryFailure = await send(`/api/driver-salaries/${driverId}/rates`, salaryPayload);
      if (salaryFailure) {
        setSaving(false);
        onBusyChange(false);
        setError(salaryFailure);
        return;
      }
    }

    setEditing(false);
    await onSaved("Pay saved");
    setSaving(false);
    onBusyChange(false);
  };

  return (
    <Box4 forwardedAs="section">
      <Row9>
        <SectionTitle>Pay</SectionTitle>
        {!editing && (
          <Row7>
            <Badge variant="outline">{PAY_TYPE_LABEL[row.pay_type]}</Badge>
            <Button variant="outline" size="sm" disabled={busy} onClick={startEditing}>
              Change
            </Button>
          </Row7>
        )}
      </Row9>

      {editing && (
        <Box7>
          <Stack3>
            <Label>{isMobile ? "How is this driver paid?" : "Paid"}</Label>
            <Grid role="radiogroup" aria-label="Pay type">
              {PAY_TYPES.map((option) => {
                const active = payType === option;
                return (
                  <Pressable
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={busy}
                    onClick={() => {
                      setPayType(option);
                      // A month's salary is not a rate for a trip, so a phone doesn't carry one into the other.
                      if (isMobile && option !== payType) {
                        setAmount(option === row.pay_type ? (option === "PER_TRIP" ? row.rate_per_trip : row.monthly_salary) : null);
                        setError(null);
                      }
                    }}
                    $active={Boolean(active)}
                  >
                    {PAY_TYPE_LABEL[option]}
                  </Pressable>
                );
              })}
            </Grid>
          </Stack3>
          <Grid2>
            <FormField label={isMobile ? (payType === "PER_TRIP" ? "Rate for each trip" : "Monthly salary") : payType === "PER_TRIP" ? "Rate (₹ per trip)" : "Salary (₹ per month)"}>
              {(control) => (
                <MoneyInput
                  {...control}
                  min={payType === "PER_TRIP" ? 1 : 0}
                  disabled={busy}
                  value={amount}
                  onValueChange={(v) => {
                    setAmount(v);
                    setError(null);
                  }}
                />
              )}
            </FormField>
            <FormField label={isMobile ? "Starting from" : "From month"}>
              {(control) => (
                <MonthPicker
                  {...control}
                  currentMonth={todayInIndia().slice(0, 7)}
                  disabled={busy}
                  value={fromMonth}
                  onValueChange={setFromMonth}
                />
              )}
            </FormField>
          </Grid2>
          {isMobile && <Alert tone="primary">{payTypeHelp(payType)}</Alert>}
          <Paragraph12>
            {payType !== row.pay_type
              ? `Switches this driver to ${PAY_TYPE_LABEL[payType].toLowerCase()} from that month onward. Earlier months keep how they were paid.`
              : "Applies from that month onward. Earlier months keep the figure they had."}
          </Paragraph12>
          <ErrorNote message={error} />
          <Row8>
            {hasAnyBasis && (
              <Button variant="ghost" size="sm" disabled={busy} onClick={() => setEditing(false)}>
                Cancel
              </Button>
            )}
            <Button size="sm" disabled={busy} onClick={save}>
              {saving ? "Saving…" : isMobile ? "Save pay" : "Save"}
            </Button>
          </Row8>
        </Box7>
      )}

      {!editing && row.pay_type === "MONTHLY" && detail.rates.length > 0 && (
        <StyledList>
          {detail.rates.map((rate) => (
            <Row10 key={rate.id}>
              <Text3>
                From {formatMonth(rate.effective_from)}
              </Text3>
              <StyledMoney2 value={rate.monthly_salary} />
            </Row10>
          ))}
        </StyledList>
      )}

      {!editing && row.pay_type === "PER_TRIP" && detail.payTypes.length > 0 && (
        <StyledList>
          {detail.payTypes
            .filter((pt) => pt.pay_type === "PER_TRIP")
            .map((pt) => (
              <Row10 key={pt.id}>
                <Text3>
                  From {formatMonth(pt.effective_from)}
                </Text3>
                {pt.rate_per_trip != null && (
                  <Text11>
                    <Money value={pt.rate_per_trip} />/trip
                  </Text11>
                )}
              </Row10>
            ))}
        </StyledList>
      )}
    </Box4>
  );
}

/**
 * How many trips this PER_TRIP driver ran this month — a single figure,
 * corrected in place like a salary rate, not an append-only ledger.
 * Only rendered when the driver is currently paid per trip.
 */
function TripCountSection({
  detail,
  driverId,
  month,
  onSaved,
  busy,
  onBusyChange,
}: {
  detail: SalaryDriverDetail;
  driverId: number;
  month: string;
  onSaved: (message: string) => Promise<void>;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
}) {
  const current = detail.tripCount?.trip_count ?? null;
  const [editing, setEditing] = useState(current == null);
  const [count, setCount] = useState<number | null>(current);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (count == null || count < 0) {
      setError("Enter a whole number of trips (0 or more)");
      return;
    }
    setSaving(true);
    onBusyChange(true);
    setError(null);
    const payload: SetTripCountPayload = { period_month: month, trip_count: count };
    const failure = await send(`/api/driver-salaries/${driverId}/trip-count`, payload);
    if (failure) {
      setSaving(false);
      onBusyChange(false);
      setError(failure);
      return;
    }
    setEditing(false);
    await onSaved("Trips saved");
    setSaving(false);
    onBusyChange(false);
  };

  return (
    <Box4 forwardedAs="section">
      <Row9>
        <SectionTitle>Trips · {formatMonth(month)}</SectionTitle>
        {!editing && (
          <Button
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => {
              setCount(current);
              setError(null);
              setEditing(true);
            }}
          >
            {current == null ? "Enter trips" : "Change"}
          </Button>
        )}
      </Row9>

      {editing ? (
        <Box7>
          <FormField label="Trips this month">
            {(control) => (
              <NumberInput
                {...control}
                min={0}
                autoFocus
                disabled={busy}
                value={count}
                onValueChange={(v) => {
                  setCount(v);
                  setError(null);
                }}
              />
            )}
          </FormField>
          <ErrorNote message={error} />
          <Row8>
            {current != null && (
              <Button variant="ghost" size="sm" disabled={busy} onClick={() => setEditing(false)}>
                Cancel
              </Button>
            )}
            <Button size="sm" disabled={busy} onClick={save}>
              {saving ? "Saving…" : "Save trips"}
            </Button>
          </Row8>
        </Box7>
      ) : (
        current != null && (
          <Paragraph13>
            <Text12>{current}</Text12>{" "}
            <Text3>{current === 1 ? "trip" : "trips"} entered</Text3>
          </Paragraph13>
        )
      )}
    </Box4>
  );
}

// ─── Advances and deductions for the month ───

function EntriesSection({
  detail,
  driverId,
  month,
  onSaved,
  busy,
  onBusyChange,
}: {
  detail: SalaryDriverDetail;
  driverId: number;
  month: string;
  onSaved: (message: string) => Promise<void>;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
}) {
  const [adding, setAdding] = useState<SalaryEntryType | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  // An entry for a past month's sheet is dated today by default; the salary
  // month it comes out of is the sheet being looked at. Today is the business
  // day in India: the UTC date is still "yesterday" until 05:30.
  const today = todayInIndia();
  const [entryDate, setEntryDate] = useState<string | null>(today);
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmReverse, setConfirmReverse] = useState<number | null>(null);
  const [reverseError, setReverseError] = useState<string | null>(null);

  const startAdding = (type: SalaryEntryType) => {
    setAdding(type);
    setAmount(null);
    setDescription("");
    setEntryDate(today);
    setError(null);
  };

  const save = async () => {
    if (!adding) return;
    if (amount == null || amount <= 0) {
      setError("Enter an amount greater than zero");
      return;
    }
    setSaving(true);
    onBusyChange(true);
    setError(null);
    const payload: CreateSalaryEntryPayload = {
      entry_type: adding,
      amount,
      entry_date: entryDate ?? today,
      period_month: month,
      description: description.trim() || null,
    };
    const failure = await send(`/api/driver-salaries/${driverId}/entries`, payload);
    if (failure) {
      setSaving(false);
      onBusyChange(false);
      setError(failure);
      return;
    }
    setAdding(null);
    await onSaved(adding === "ADVANCE" ? "Advance added" : "Deduction added");
    setSaving(false);
    onBusyChange(false);
  };

  const isMobile = useIsMobile();
  const undoing = isMobile ? detail.entries.find((e) => e.id === confirmReverse) : undefined;

  const entryNote = (entry: SalaryEntry) => (isMobile ? ledgerNote(entry.description) : entry.description);

  const reverse = async (entry: SalaryEntry) => {
    setSaving(true);
    onBusyChange(true);
    setReverseError(null);
    const failure = await send(
      `/api/driver-salaries/${driverId}/entries/${entry.id}/reverse`,
      {},
    );
    // A phone's sheet stays open to show why it was refused.
    if (!failure || !isMobile) setConfirmReverse(null);
    if (failure) {
      setSaving(false);
      onBusyChange(false);
      setReverseError(failure);
      return;
    }
    await onSaved(entry.entry_type === "ADVANCE" ? "Advance undone" : "Deduction undone");
    setSaving(false);
    onBusyChange(false);
  };

  return (
    <Box4 forwardedAs="section">
      <Row11>
        <SectionTitle>Advances &amp; deductions · {formatMonth(month)}</SectionTitle>
        {!adding && (
          <Row12>
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => startAdding("ADVANCE")}
            >
              Add advance
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => startAdding("DEDUCTION")}
            >
              Add deduction
            </Button>
          </Row12>
        )}
      </Row11>

      {adding && (
        <Box7>
          <Paragraph9>
            {adding === "ADVANCE"
              ? `Advance against ${formatMonth(month)}'s salary`
              : `Deduction from ${formatMonth(month)}'s salary`}
          </Paragraph9>
          <Grid2>
            <FormField label="Amount (₹)">
              {(control) => (
                <MoneyInput
                  {...control}
                  min={0}
                  autoFocus
                  disabled={busy}
                  value={amount}
                  onValueChange={(v) => {
                    setAmount(v);
                    setError(null);
                  }}
                />
              )}
            </FormField>
            <FormField label={adding === "ADVANCE" ? "Given on" : "Date"}>
              {(control) => (
                <DatePicker
                  {...control}
                  today={today}
                  max={today}
                  disabled={busy}
                  value={entryDate}
                  onValueChange={setEntryDate}
                />
              )}
            </FormField>
          </Grid2>
          <FormField label="Note (optional)">
            {(control) => (
              <Input
                {...control}
                maxLength={SALARY_DESCRIPTION_MAX_LENGTH}
                disabled={busy}
                placeholder={adding === "ADVANCE" ? "e.g. cash for family function" : "e.g. tyre damage"}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            )}
          </FormField>
          <ErrorNote message={error} />
          <Row8>
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => setAdding(null)}>
              Cancel
            </Button>
            <Button size="sm" disabled={busy} onClick={save}>
              {saving ? "Saving…" : adding === "ADVANCE" ? "Record advance" : "Record deduction"}
            </Button>
          </Row8>
        </Box7>
      )}

      <ErrorNote message={undoing ? null : reverseError} />
      <ConfirmModal
        isOpen={!!undoing}
        onClose={() => {
          setConfirmReverse(null);
          setReverseError(null);
        }}
        onConfirm={() => undoing && void reverse(undoing)}
        title="Reverse entry"
        description=""
        isLoading={saving}
        error={reverseError}
        phone={undoing && { ...undoSalaryEntryWords(undoing, detail.row.name), icon: <WalletIcon size={20} />, tone: "warning" }}
      />

      {detail.entries.length === 0 ? (
        <Paragraph14>
          Nothing taken off this month&apos;s salary.
        </Paragraph14>
      ) : (
        <StyledList2>
          {detail.entries.map((entry) => {
            // A cancelled entry and the row that cancelled it both stay on
            // record, struck through, and neither counts.
            const dead = entry.is_reversed || entry.is_reversal;
            // Carry-forward entries can only be undone by unsettling the
            // settlement that made them — the route refuses a direct
            // reverse. Hide the button here too instead of letting the
            // click round-trip into that 400.
            const canReverse = !dead && !entry.is_carry_forward;
            return (
              <Row13
                key={entry.id}
                $isCarryForwardDead={Boolean(entry.is_carry_forward && !dead)}
              >
                <Box8>
                  <Row14>
                    <Text13 $dead={Boolean(dead)}>
                      {entryLabel(entry)} · {formatCurrency(entry.amount)}
                    </Text13>
                    {entry.is_carry_forward && (
                      <Badge variant="warning-subtle">Carried in</Badge>
                    )}
                    {entry.is_reversed && <Badge variant="outline">{isMobile ? "Undone" : "Reversed"}</Badge>}
                    {entry.is_reversal && <Badge variant="outline">{isMobile ? "Correction" : "Reversal"}</Badge>}
                  </Row14>
                  <Box9>
                    {formatDate(entry.entry_date)}
                    {entryNote(entry) && ` · ${entryNote(entry)}`}
                  </Box9>
                </Box8>
                {canReverse &&
                  (confirmReverse === entry.id && !isMobile ? (
                    <Row15>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() => setConfirmReverse(null)}
                      >
                        Keep
                      </Button>
                      <StyledButton
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => void reverse(entry)}
                      >
                        Reverse
                      </StyledButton>
                    </Row15>
                  ) : (
                    <StyledButton4
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => setConfirmReverse(entry.id)}
                    >
                      {isMobile ? "Undo" : "Reverse"}
                    </StyledButton4>
                  ))}
              </Row13>
            );
          })}
        </StyledList2>
      )}
    </Box4>
  );
}

export const SalaryDriverModal: React.FC<SalaryDriverModalProps> = ({
  driverId,
  ...rest
}) => {
  const [busy, setBusy] = useState(false);
  return (
    <Modal
      open={driverId !== null}
      // Closing mid-save would leave the request running with nothing on
      // screen to say whether it worked, so X, Esc and a click outside wait.
      onOpenChange={(open) => !open && !busy && rest.onClose()}
    >
      <StyledModalContent>
        {/* Keyed so a different driver starts from a clean, loading state. */}
        {driverId !== null && (
          <SalaryDriverBody
            key={driverId}
            driverId={driverId}
            busy={busy}
            onBusyChange={setBusy}
            {...rest}
          />
        )}
      </StyledModalContent>
    </Modal>
  );
};

export default SalaryDriverModal;
