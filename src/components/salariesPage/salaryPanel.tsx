"use client";

import { useCallback, useEffect, useState } from "react";
import { useSavedToast } from "@/hooks/useSavedToast";
import { callApi } from "@/lib/callApi";
import { ledgerNote } from "@/lib/confirmWords";
import { addMonths, dayInIndia } from "@/lib/dateOnly";
import { formatCurrency, formatDayMonth, formatMonth } from "@/lib/format";
import { statusLabel } from "@/lib/statusLabels";
import { Alert } from "@ui/components/alert";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { DisclosureSummary } from "@ui/components/disclosure";
import { Modal } from "@ui/components/modal";
import { Skeleton } from "@ui/components/skeleton";
import { WalletIcon } from "@ui/icons";
import { ConfirmModal } from "@ui/patterns/confirmModal";
import { ErrorState } from "@ui/patterns/errorState";
import { FigureLines, RecordBox } from "@ui/patterns/recordParts";
import { cutWords, monthName, paidOn, payBasisWords, payFrom, payHistory } from "./salariesDesktop.utils";
import { hasPayBasis, undoSalaryEntryWords } from "./salariesPhone.utils";
import { SalaryEntryForm, SalaryPayForm, SalarySetForm, SalaryTripsForm } from "./salaryForms";
import { sendSalary } from "./salaryRequests";
import type { SalaryDriverDetail, SalaryEntry } from "./salariesPage.types";
import {
  Actions,
  Amount,
  DangerButton,
  Entry,
  EntryName,
  EntryNote,
  EntryText,
  Entries,
  Hero,
  HeroFigure,
  HistoryLine,
  PanelBody,
  PanelFoot,
  Part,
  PartTitle,
  PastPay,
  Quiet,
  StatusLine,
} from "./salariesDesktop.styled";

type Form = "advance" | "deduction" | "set" | "trips" | "pay" | null;

export interface SalaryPanelProps {
  /** Null closes the panel. */
  driverId: number | null;
  /** YYYY-MM, the sheet the panel was opened from. */
  month: string;
  onClose: () => void;
  /** After any change, so the sheet behind can reload. */
  onChanged: () => void;
}

const entryLabel = (entry: SalaryEntry) =>
  // A carried-in shortfall is stored as a deduction but is owed to the driver, so it isn't called one.
  entry.is_carry_forward ? (entry.entry_type === "DEDUCTION" ? "Owed from last month" : "Overpaid last month") : entry.entry_type === "ADVANCE" ? "Advance" : "Deduction";

/** One driver's month beside the sheet: how the pay is worked out, what was taken off it, and paying it. */
function PanelOf({ driverId, month, onClose, onChanged }: Omit<SalaryPanelProps, "driverId"> & { driverId: number }) {
  const saved = useSavedToast();
  const [detail, setDetail] = useState<SalaryDriverDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Form>(null);
  const [undoing, setUndoing] = useState<SalaryEntry | "payment" | null>(null);
  const [busy, setBusy] = useState(false);
  const [undoError, setUndoError] = useState<string | null>(null);

  const load = useCallback(
    (signal?: AbortSignal) =>
      callApi<SalaryDriverDetail>(`/api/driver-salaries/${driverId}?month=${month}`, { signal, fallbackError: "Failed to load" }).then((result) => {
        if (signal?.aborted) return;
        if (result.ok) {
          setDetail(result.data);
          setLoadError(null);
        } else setLoadError(result.error);
        setLoading(false);
      }),
    [driverId, month],
  );
  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const retry = () => {
    setLoading(true);
    void load();
  };
  const changed = () => {
    void load();
    onChanged();
  };

  const undo = async () => {
    if (!detail || !undoing || busy) return;
    setBusy(true);
    setUndoError(null);
    let failure: string | null;
    if (undoing === "payment") {
      const result = await callApi(`/api/driver-salaries/${driverId}/settle/${detail.settlement?.id}`, { method: "DELETE", fallbackError: "Failed to undo" });
      failure = result.ok ? null : result.error;
    } else {
      failure = await sendSalary(`/api/driver-salaries/${driverId}/entries/${undoing.id}/reverse`, {});
    }
    setBusy(false);
    if (failure) {
      setUndoError(failure);
      return;
    }
    const words = undoing === "payment" ? `${monthName(month)} is open again` : undoing.entry_type === "ADVANCE" ? "Advance undone" : "Deduction undone";
    saved(words, words);
    setUndoing(null);
    changed();
  };

  if (!detail) {
    return (
      <Modal open onOpenChange={(open) => !open && onClose()} placement="right" width={480} title="Salary" description={formatMonth(month)}>
        <PanelBody aria-busy={loading}>
          {loadError ? (
            <ErrorState title="This salary did not load" description={loadError} onRetry={retry} retrying={loading} />
          ) : (
            [10, 18, 14, 14, 14].map((w, i) => <Skeleton key={i} width={`${w}rem`} height="1.5rem" />)
          )}
        </PanelBody>
      </Modal>
    );
  }

  const { row, settlement } = detail;
  const perTrip = row.pay_type === "PER_TRIP";
  const basis = hasPayBasis(row);
  const cuts = cutWords(row);
  const next = monthName(addMonths(month, 1));
  const net = settlement ? settlement.amount_paid : row.net_pay;
  const history = payHistory(detail.rates, detail.payTypes);
  const current = history.find((step) => step.from.slice(0, 7) <= month);
  // Marks can still be corrected after a month is paid. What was worked out then is
  // compared, never the amount paid, which may differ on purpose.
  const drifted = settlement != null && row.net_pay != null && row.net_pay !== settlement.net_pay_computed;
  const canPay = !settlement && row.net_pay != null && !detail.is_provisional;
  const formProps = { row, month, nested: true, onClose: () => setForm(null), onSaved: changed };

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      placement="right"
      width={480}
      title={row.name}
      description={
        <StatusLine>
          {formatMonth(month)}
          {settlement && <Badge variant={statusLabel("salary", "paid").variant}>{paidOn(dayInIndia(settlement.created_at))}</Badge>}
          {!row.is_active && <Badge variant={statusLabel("person", "inactive").variant}>{statusLabel("person", "inactive").label}</Badge>}
        </StatusLine>
      }
      footer={
        <PanelFoot>
          {settlement ? (
            <DangerButton variant="outline" onClick={() => setUndoing("payment")} data-testid="salary-undo-payment">
              Undo payment
            </DangerButton>
          ) : canPay ? (
            <Button onClick={() => setForm("pay")} data-testid="salary-pay">
              Pay {formatMonth(month)}
            </Button>
          ) : (
            <Quiet>{detail.is_provisional ? `You can pay from ${payFrom(month)}.` : perTrip && basis ? "Enter the trips to pay this month." : "Set the pay to pay this month."}</Quiet>
          )}
        </PanelFoot>
      }
    >
      <PanelBody data-testid="salary-panel">
        {loadError && (
          <Alert
            tone="danger"
            action={
              <Button variant="outline" size="sm" onClick={retry} disabled={loading}>
                Try again
              </Button>
            }
          >
            These figures may be out of date. {loadError}
          </Alert>
        )}
        <Hero>
          <Quiet>{settlement ? "Paid" : "Net pay"}</Quiet>
          <HeroFigure $bad={(net ?? 0) < 0}>{net != null ? formatCurrency(net) : basis ? "Trips not entered" : perTrip ? "Rate not set" : "Salary not set"}</HeroFigure>
          {detail.is_provisional && <Quiet>{monthName(month)} is not over, so this can still change.</Quiet>}
        </Hero>
        {drifted && <Alert tone="warning">The attendance changed after this was paid. The pay now works out to {formatCurrency(row.net_pay)}.</Alert>}
        {settlement && settlement.carry_forward !== 0 && (
          <Alert tone="primary">
            {settlement.carry_forward > 0
              ? `${formatCurrency(settlement.carry_forward)} more than was owed. It is taken off the ${next} pay.`
              : `${formatCurrency(-settlement.carry_forward)} less than was owed. It is added to the ${next} pay.`}
          </Alert>
        )}
        {settlement?.note && <EntryNote>{settlement.note}</EntryNote>}
        <FigureLines
          lines={[
            { label: perTrip ? "Trips" : "Salary", value: payBasisWords(row) },
            !perTrip && {
              label: (
                <>
                  Days cut <Quiet>{cuts ? `${cuts}, of ${detail.days_in_month} days` : "No days cut"}</Quiet>
                </>
              ),
              value: `− ${formatCurrency(row.attendance_cut)}`,
            },
            { label: "Advances", value: `− ${formatCurrency(row.advances)}` },
            { label: "Deductions", value: `− ${formatCurrency(row.deductions)}` },
            row.owed_from_last_month > 0 && { label: "Owed from last month", value: `+ ${formatCurrency(row.owed_from_last_month)}` },
            !perTrip && {
              label: "Attendance",
              value: `${row.days_present} present${row.holiday_days > 0 ? `, ${row.holiday_days} holiday` : ""}`,
            },
          ]}
        />
        {!perTrip && row.unmarked_days > 0 && !settlement && (
          <Alert tone="warning">
            {row.unmarked_days} {row.unmarked_days === 1 ? "day is" : "days are"} not marked, and counted as paid.
          </Alert>
        )}

        <Part>
          <RecordBox
            title={perTrip ? "Paid for each trip" : "Paid every month"}
            sub={current ? `${current.words.replace(" a month", "")} from ${formatMonth(current.from)}` : "Not set"}
            action={
              <Button variant="outline" size="sm" onClick={() => setForm("set")}>
                {basis ? "Change" : perTrip ? "Set rate" : "Set salary"}
              </Button>
            }
          />
          {history.length > 1 && (
            <PastPay>
              <DisclosureSummary>All pay changes ({history.length})</DisclosureSummary>
              {history.map((step) => (
                <HistoryLine key={step.id}>
                  <Quiet>From {formatMonth(step.from)}</Quiet>
                  {step.words}
                </HistoryLine>
              ))}
            </PastPay>
          )}
          {perTrip && basis && (
            <RecordBox
              title={row.trip_count == null ? "Trips not entered" : `${row.trip_count} ${row.trip_count === 1 ? "trip" : "trips"} in ${monthName(month)}`}
              sub={settlement ? undefined : "Entered by hand each month"}
              action={
                !settlement && (
                  <Button variant="outline" size="sm" onClick={() => setForm("trips")}>
                    {row.trip_count == null ? "Enter trips" : "Change trips"}
                  </Button>
                )
              }
            />
          )}
        </Part>

        <Part>
          <PartTitle level={3}>Advances and deductions</PartTitle>
          {detail.entries.length === 0 ? (
            <Quiet>Nothing taken off this month.</Quiet>
          ) : (
            <Entries>
              {detail.entries.map((entry) => {
                // An undone entry and the line that undid it both stay on record, crossed out, and neither counts.
                const dead = entry.is_reversed || entry.is_reversal;
                const owed = entry.is_carry_forward && entry.entry_type === "DEDUCTION";
                const note = entry.is_carry_forward ? "Carried from last month" : ledgerNote(entry.description);
                return (
                  <Entry key={entry.id}>
                    <EntryText>
                      <EntryName $dead={dead}>{entryLabel(entry)}</EntryName>
                      <EntryNote>{[formatDayMonth(entry.entry_date), note].filter(Boolean).join(" · ")}</EntryNote>
                    </EntryText>
                    {dead && <Badge variant="outline">{entry.is_reversal ? "Correction" : "Undone"}</Badge>}
                    <Amount $dead={dead}>
                      {owed ? "+" : "−"} {formatCurrency(entry.amount)}
                    </Amount>
                    {!dead && !entry.is_carry_forward && !settlement && (
                      <Button variant="ghost" size="sm" onClick={() => setUndoing(entry)} aria-label={`Undo ${entryLabel(entry).toLowerCase()} of ${formatCurrency(entry.amount)}`}>
                        Undo
                      </Button>
                    )}
                  </Entry>
                );
              })}
            </Entries>
          )}
          {settlement ? (
            <Quiet>{monthName(month)} is paid and locked. Undo the payment to change anything.</Quiet>
          ) : (
            <Actions>
              <Button variant="outline" size="sm" onClick={() => setForm("advance")}>
                Give advance
              </Button>
              <Button variant="outline" size="sm" onClick={() => setForm("deduction")}>
                Add a deduction
              </Button>
            </Actions>
          )}
        </Part>
      </PanelBody>

      {(form === "advance" || form === "deduction") && <SalaryEntryForm {...formProps} type={form === "advance" ? "ADVANCE" : "DEDUCTION"} />}
      {form === "set" && <SalarySetForm {...formProps} daysInMonth={detail.days_in_month} />}
      {form === "trips" && <SalaryTripsForm {...formProps} />}
      {form === "pay" && <SalaryPayForm {...formProps} />}

      <ConfirmModal
        isOpen={undoing !== null}
        onClose={() => {
          setUndoing(null);
          setUndoError(null);
        }}
        onConfirm={() => void undo()}
        title=""
        description=""
        isLoading={busy}
        error={undoError}
        phone={
          undoing === "payment" && settlement
            ? {
                title: "Undo this payment?",
                name: row.name,
                lines: [`${formatMonth(month)} · ${paidOn(dayInIndia(settlement.created_at)).toLowerCase()} · ${formatCurrency(settlement.amount_paid)}`],
                text: `${monthName(month)} opens again, so you can correct attendance, advances or the amount, and pay again.${settlement.carry_forward !== 0 ? ` What was carried into ${next} is taken back.` : ""}`,
                confirmText: "Undo payment",
                icon: <WalletIcon size={20} />,
                tone: "warning",
              }
            : undoing && undoing !== "payment"
              ? { ...undoSalaryEntryWords(undoing, row.name), icon: <WalletIcon size={20} />, tone: "warning" }
              : null
        }
      />
    </Modal>
  );
}

export function SalaryPanel({ driverId, ...rest }: SalaryPanelProps) {
  // Keyed so another driver starts from a clean, loading panel.
  return driverId === null ? null : <PanelOf key={driverId} driverId={driverId} {...rest} />;
}
