"use client";

import { PhoneSearch } from "@ui/mobile/phoneSearch";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { callApi, downloadFile } from "@/lib/callApi";
import { lazyModal } from "@/lib/lazyModal";
import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon, HandCoinsIcon, SearchIcon } from "@ui/icons";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { addMonths } from "@/lib/dateOnly";
import { formatMonth } from "@/lib/format";
import { EmptyState } from "@ui/patterns/emptyState";
import { ErrorState } from "@ui/patterns/errorState";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { SalaryPhoneList, SalaryPhoneSummary } from "./salariesPhone";
import { Arrow, ErrorNote, MonthButton, MonthCard, Note, Search, Stack as PhoneStack } from "./salariesPhone.styled";
import { FloatingActionButton, PhoneBarButton } from "@ui/components/floatingActionButton";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { SalariesDesktop } from "./salariesDesktop";
import type { SalaryStep } from "./salariesDesktop.utils";
import type { SalaryPayments, SalaryRow, SalarySheet } from "./salariesPage.types";
import { MonthCalendar } from "@ui/components/monthPicker";
import { Popover } from "@ui/components/popover";

// Lazy-loaded: only needed once a driver is opened.
const SalaryDriverModal = lazyModal(
  () => import("./salaryDriverModal").then((m) => m.SalaryDriverModal),
  ({ driverId }) => driverId != null,
);

// Lazy-loaded: only needed when several salaries are being set.
const SetSalariesModal = lazyModal(() => import("./setSalariesModal").then((m) => m.SetSalariesModal));

// Lazy-loaded: the wide screen's panel and forms, once one is opened.
const SalaryPanel = lazyModal(
  () => import("./salaryPanel").then((m) => m.SalaryPanel),
  ({ driverId }) => driverId != null,
);
const SetSalariesDesktop = lazyModal(() => import("./setSalariesDesktop").then((m) => m.SetSalariesDesktop));
const SalaryEntryForm = lazyModal(() => import("./salaryForms").then((m) => m.SalaryEntryForm));
const SalarySetForm = lazyModal(() => import("./salaryForms").then((m) => m.SalarySetForm));
const SalaryTripsForm = lazyModal(() => import("./salaryForms").then((m) => m.SalaryTripsForm));
const SalaryPayForm = lazyModal(() => import("./salaryForms").then((m) => m.SalaryPayForm));

/**
 * The month's salary sheet: one line per driver, worked out by the server
 * from each driver's monthly salary, the attendance marks, and any advances
 * or deductions. Nothing on this page computes money — it shows the sheet and
 * reloads it after every change.
 */
export function SalariesPage() {
  const { loading: authLoading } = useAuth();
  const isMobile = useIsMobile();

  const [sheet, setSheet] = useState<SalarySheet | null>(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [show, setShow] = useState<"all" | "unsettled" | "paid">("all");
  // The phone header's month grid.
  const [monthsOpen, setMonthsOpen] = useState(false);
  const [monthAnchor, setMonthAnchor] = useState<HTMLButtonElement | null>(null);
  // "Salary" on the Drivers page opens that driver here.
  const linkedDriver = Number(useSearchParams()?.get("driver"));
  const [openDriverId, setOpenDriverId] = useState<number | null>(Number.isInteger(linkedDriver) && linkedDriver > 0 ? linkedDriver : null);
  const [settingSalaries, setSettingSalaries] = useState(false);
  // A form opened from a driver's own line on a wide screen.
  const [step, setStep] = useState<{ row: SalaryRow; step: Exclude<SalaryStep, null> } | null>(null);
  const [lastMonth, setLastMonth] = useState<SalaryPayments | null>(null);
  // The month last asked for, so "Try again" asks for the same one.
  const [askedMonth, setAskedMonth] = useState<string | undefined>(undefined);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // Stepping months quickly overlaps requests; only the newest may land.
  const ticket = useRef(0);

  // Sends the request and fills the screen when it answers. It sets no state
  // before that, so the first load can run from an effect.
  const requestSheet = useCallback((month?: string) => {
    const mine = ++ticket.current;
    return callApi<SalarySheet>(`/api/driver-salaries${month ? `?month=${month}` : ""}`, {
      fallbackError: "Failed to load salaries",
    }).then((result) => {
      // A newer load was started meanwhile: let that one fill the screen.
      if (mine !== ticket.current) return;
      if (result.ok) setSheet(result.data);
      else setError(result.error);
      setFetching(false);
    });
  }, []);

  // Every later load (another month, a retry, after a change) shows the spinner first.
  const fetchSheet = useCallback(
    (month?: string) => {
      setFetching(true);
      setError(null);
      setAskedMonth(month);
      return requestSheet(month);
    },
    [requestSheet],
  );

  // The first load uses the initial state (fetching, no error).
  const initialFetchDone = useRef(false);
  useEffect(() => {
    if (!authLoading && !initialFetchDone.current) {
      initialFetchDone.current = true;
      void requestSheet();
    }
  }, [authLoading, requestSheet]);

  // This month on a wide screen also says who is still waiting for last month's pay.
  // It is a reminder only: when it can't be read, nothing is shown.
  const running = sheet && sheet.month === sheet.today.slice(0, 7) ? sheet.month : null;
  useEffect(() => {
    if (isMobile || !running) return;
    const controller = new AbortController();
    void callApi<SalarySheet>(`/api/driver-salaries?month=${addMonths(running, -1)}`, { signal: controller.signal }).then((result) => {
      if (!controller.signal.aborted) setLastMonth(result.ok ? (result.data.payments ?? null) : null);
    });
    return () => controller.abort();
  }, [isMobile, running]);

  const stepProps = { month: sheet?.month ?? "", onClose: () => setStep(null), onSaved: () => void fetchSheet(sheet?.month) };

  const query = search.trim().toLowerCase();
  const rows = useMemo(
    () =>
      (sheet?.drivers ?? []).filter(
        (row) =>
          !query ||
          row.name.toLowerCase().includes(query) ||
          (row.place ?? "").toLowerCase().includes(query),
      ),
    [sheet, query],
  );

  const exportSheet = async () => {
    if (!sheet) return;
    setExporting(true);
    setExportError(null);
    const result = await downloadFile(
      `/api/driver-salaries/export?month=${sheet.month}`,
      `driver_salaries_${sheet.month}.csv`,
    );
    if (!result.ok) setExportError("Couldn't download the export. Try again.");
    setExporting(false);
  };

  if (!isMobile) {
    return (
      <>
        <SalariesDesktop
          sheet={sheet}
          rows={rows}
          loading={authLoading || fetching}
          error={error}
          onRetry={() => fetchSheet(askedMonth)}
          lastMonth={sheet && sheet.month === sheet.today.slice(0, 7) ? lastMonth : null}
          onMonth={fetchSheet}
          search={search}
          onSearch={setSearch}
          exporting={exporting}
          exportError={exportError}
          onExport={() => void exportSheet()}
          onSetSalaries={() => setSettingSalaries(true)}
          onOpen={setOpenDriverId}
          onStep={(row, step) => setStep({ row, step })}
        />
        {sheet && (
          <>
            <SalaryPanel driverId={openDriverId} month={sheet.month} onClose={() => setOpenDriverId(null)} onChanged={() => fetchSheet(sheet.month)} />
            {settingSalaries && (
              <SetSalariesDesktop drivers={sheet.drivers} month={sheet.month} onClose={() => setSettingSalaries(false)} onSaved={() => fetchSheet(sheet.month)} />
            )}
            {step?.step === "advance" && <SalaryEntryForm {...stepProps} row={step.row} type="ADVANCE" />}
            {step?.step === "set" && <SalarySetForm {...stepProps} row={step.row} daysInMonth={sheet.days_in_month} />}
            {step?.step === "trips" && <SalaryTripsForm {...stepProps} row={step.row} />}
            {step?.step === "pay" && <SalaryPayForm {...stepProps} row={step.row} />}
          </>
        )}
      </>
    );
  }

  // First load: the page's own shape, with placeholders where the figures go.
  if (authLoading || (fetching && !sheet)) {
    return (
      <PhoneStack>
        <SalaryPhoneSummary loading />
        <RowsSkeleton />
      </PhoneStack>
    );
  }
  if (!sheet) {
    return (
      <ErrorState
        title="Couldn't load salaries"
        description={error ?? undefined}
        onRetry={() => fetchSheet()}
      />
    );
  }

  const currentMonth = sheet.today.slice(0, 7);
  const { totals } = sheet;

  const withoutSalary = totals.drivers_without_salary;
  const emptyState =
    sheet.drivers.length === 0 ? (
      <EmptyState
        title="No drivers yet"
        description="Add drivers on the Drivers page; they appear here once they exist."
        icon={HandCoinsIcon}
      />
    ) : rows.length === 0 ? (
      <EmptyState
        title="No drivers found"
        description="No driver matches this search."
        icon={SearchIcon}
      />
    ) : null;

  const unsalaried = sheet.drivers.filter(
    (d) => d.is_active && d.pay_type === "MONTHLY" && d.monthly_salary == null && !d.is_settled,
  );

  const driverModal = (
    <>
      <SalaryDriverModal
        driverId={openDriverId}
        month={sheet.month}
        onClose={() => setOpenDriverId(null)}
        onChanged={() => fetchSheet(sheet.month)}
      />
      {settingSalaries && (
        <SetSalariesModal
          drivers={unsalaried}
          month={sheet.month}
          onClose={() => setSettingSalaries(false)}
          onSaved={() => fetchSheet(sheet.month)}
        />
      )}
    </>
  );

  const unsettledCount = sheet.drivers.filter((d) => !d.is_settled).length;
  const paidCount = sheet.drivers.length - unsettledCount;
  const shown = rows.filter((r) => show === "all" || (show === "paid") === r.is_settled);
  return (
    <PhoneStack>
      {unsalaried.length > 0 && (
        <FloatingActionButton
          label="Set pay"
          icon={null}
          disabled={fetching}
          onClick={() => setSettingSalaries(true)}
          testId="salaries-set-phone"
        />
      )}
      <PhoneBarButton
        label={exporting ? "Preparing download" : "Download this month"}
        icon={<DownloadIcon size={20} />}
        testId="salaries-export-btn"
        loading={exporting}
        disabled={fetching || sheet.drivers.length === 0}
        onClick={exportSheet}
      />

      <MonthCard>
        <Arrow
          type="button"
          aria-label="Previous month"
          onClick={() => fetchSheet(addMonths(sheet.month, -1))}
          disabled={fetching}
        >
          <ChevronLeftIcon size={20} />
        </Arrow>
        {/* The month doubles as the picker: tapping it opens the months. */}
        <MonthButton
          type="button"
          ref={setMonthAnchor}
          data-testid="salaries-month-input"
          aria-label={`Choose month, ${formatMonth(sheet.month)} selected`}
          aria-haspopup="dialog"
          aria-expanded={monthsOpen}
          disabled={fetching}
          onClick={() => setMonthsOpen((open) => !open)}
        >
          {formatMonth(sheet.month)}
        </MonthButton>
        <Popover open={monthsOpen && !fetching} onOpenChange={setMonthsOpen} anchor={monthAnchor} width={288}>
          <MonthCalendar
            value={sheet.month}
            currentMonth={currentMonth}
            max={currentMonth}
            onSelect={(month) => {
              setMonthsOpen(false);
              if (month) void fetchSheet(month);
            }}
          />
        </Popover>
        <Arrow
          type="button"
          aria-label="Next month"
          onClick={() => fetchSheet(addMonths(sheet.month, 1))}
          disabled={fetching || sheet.month >= currentMonth}
        >
          <ChevronRightIcon size={20} />
        </Arrow>
      </MonthCard>

      {exportError && <ErrorNote>{exportError}</ErrorNote>}
      {error && <ErrorNote>{error}</ErrorNote>}

      <SalaryPhoneSummary sheet={sheet} loading={fetching} />
      {withoutSalary > 0 && (
        <Note>
          {withoutSalary} {withoutSalary === 1 ? "driver has" : "drivers have"} no pay worked out yet (no salary
          set, or no trips entered) and {withoutSalary === 1 ? "is" : "are"} not in these totals.
        </Note>
      )}

      {sheet.drivers.length > 0 && (
        <PhoneSearch label="Search drivers" active={search !== ""} onCancel={() => setSearch("")}>
        <Search
          data-testid="salaries-search-input"
          placeholder="Search driver or place"
          aria-label="Search drivers"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<SearchIcon size={16} />}
          clearable
          clearLabel="Clear search"
        />
        </PhoneSearch>
      )}
      {sheet.drivers.length > 0 && (
        <SegmentedControl
          aria-label="Show"
          idPrefix="salaries-show"
          fullWidth
          value={show}
          onValueChange={(key) => setShow(key as typeof show)}
          items={[
            { key: "all", label: "All", count: sheet.drivers.length },
            { key: "unsettled", label: "To pay", count: unsettledCount },
            { key: "paid", label: "Paid", count: paidCount },
          ]}
        />
      )}

      <LoadingOverlay busy={fetching}>
        {emptyState ??
          (shown.length === 0 ? (
            <EmptyState
              title={show === "paid" ? "Nobody paid yet" : "Everyone is paid"}
              description={show === "paid" ? "No driver's month is settled yet." : "Every driver's month is settled."}
              icon={HandCoinsIcon}
            />
          ) : (
            <SalaryPhoneList rows={shown} onOpen={setOpenDriverId} />
          ))}
      </LoadingOverlay>

      {driverModal}
    </PhoneStack>
  );
}
