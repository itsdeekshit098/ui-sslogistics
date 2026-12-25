"use client";

import { PhoneSearch } from "@ui/mobile/phoneSearch";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { callApi, downloadFile } from "@/lib/callApi";
import { lazyModal } from "@/lib/lazyModal";
import { TruncatedText } from "@ui/components/truncatedText";
import { AlertTriangleIcon, ChevronLeftIcon, ChevronRightIcon, DownloadIcon, HandCoinsIcon, SearchIcon, WalletIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { addMonths } from "@/lib/dateOnly";
import { formatMonth } from "@/lib/format";
import { Button } from "@ui/components/button";
import { DataTable } from "@ui/patterns/dataTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { Money } from "@ui/components/money";
import { PageHeader } from "@ui/patterns/pageHeader";
import { StatCard } from "@ui/patterns/statCard";
import { EmptyState } from "@ui/patterns/emptyState";
import { ErrorState } from "@ui/patterns/errorState";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { SalaryMobileList } from "./salaryMobileList";
import { SalaryPhoneList, SalaryPhoneSummary } from "./salariesPhone";
import { Arrow, ErrorNote, MonthButton, MonthCard, Note, Search, Stack as PhoneStack } from "./salariesPhone.styled";
import { FloatingActionButton, PhoneBarButton } from "@ui/components/floatingActionButton";
import { SegmentedControl } from "@ui/components/segmentedControl";
import type { SalaryRow, SalarySheet } from "./salariesPage.types";
import { Text } from "@ui/components/text";
import { MonthCalendar } from "@ui/components/monthPicker";
import { Popover } from "@ui/components/popover";
import { Box10, Box5, Box6, Box7, Box8, Box9, Grid, Paragraph2, Paragraph4, Paragraph5, Row7, Row8, Row9, SalariesSearchInput2, Stack, Stack2, Stack3, StyledBadge, StyledBadge2, StyledMoney, Text2, Text3, Text4, Text5, Text6, StyledStepper , MonthLabel, Text7 } from "./salariesPage.styled";

// Lazy-loaded: only needed once a driver is opened.
const SalaryDriverModal = lazyModal(
  () => import("./salaryDriverModal").then((m) => m.SalaryDriverModal),
  ({ driverId }) => driverId != null,
);

// Lazy-loaded: only needed when several salaries are being set.
const SetSalariesModal = lazyModal(() => import("./setSalariesModal").then((m) => m.SetSalariesModal));

// Lazy-loaded: only needed once an advance is being recorded.
const AddAdvanceModal = lazyModal(() => import("./addAdvanceModal").then((m) => m.AddAdvanceModal));

const DESCRIPTION =
  "Each driver's monthly pay, worked out from attendance, advances and deductions.";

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
  const [openDriverId, setOpenDriverId] = useState<number | null>(null);
  const [settingSalaries, setSettingSalaries] = useState(false);
  const [advanceDriver, setAdvanceDriver] = useState<SalaryRow | null>(null);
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

  // First load: the page's own shape, with placeholders where the figures go.
  if (authLoading || (fetching && !sheet)) {
    return isMobile ? (
      <PhoneStack>
        <SalaryPhoneSummary loading />
        <RowsSkeleton />
      </PhoneStack>
    ) : (
      <Box5>
        <PageHeader title="Salaries" description={DESCRIPTION} />
        <Grid data-testid="salaries-summary">
          <StatCard title="Monthly Salaries" loading value="" icon={<WalletIcon size={18} />} />
          <StatCard title="Attendance Cuts" loading value="" icon={<AlertTriangleIcon size={18} />} />
          <StatCard title="Advances & Deductions" loading value="" icon={<HandCoinsIcon size={18} />} />
          <StatCard title="Net Payable" loading value="" icon={<WalletIcon size={18} />} tone="positive" />
        </Grid>
        <RowsSkeleton />
      </Box5>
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

  const columns: ColumnDef<SalaryRow>[] = [
    {
      key: "driver",
      header: "Driver",
      cell: (row) => (
        <Stack>
          <Text2><TruncatedText text={row.name} maxWidth="14rem" /></Text2>
          {(row.place || !row.is_active) && (
            <Text3>
              <TruncatedText text={[row.place, !row.is_active && "Inactive"].filter(Boolean).join(" · ")} maxWidth="14rem" />
            </Text3>
          )}
        </Stack>
      ),
    },
    {
      // Shared column for both pay types: a monthly figure for MONTHLY
      // drivers, a per-trip rate for PER_TRIP ones — the two never both
      // apply to the same driver, so one column reads cleanly either way.
      key: "monthly_salary",
      header: "Salary / Rate",
      align: "right",
      cell: (row) => {
        if (row.pay_type === "PER_TRIP") {
          return row.rate_per_trip == null ? (
            <Text4>Set rate</Text4>
          ) : (
            <Text>
              <Money value={row.rate_per_trip} />
              <Text5>/trip</Text5>
            </Text>
          );
        }
        return row.monthly_salary == null ? (
          // Reads as the thing to do next; the whole row opens the driver.
          <Text4>Set salary</Text4>
        ) : (
          <Money value={row.monthly_salary} />
        );
      },
    },
    {
      key: "unpaid_days",
      header: "Unpaid Days / Trips",
      cell: (row) => {
        if (row.pay_type === "PER_TRIP") {
          return row.trip_count == null ? (
            row.rate_per_trip == null ? (
              <Text5>—</Text5>
            ) : (
              <Text6>Enter trips</Text6>
            )
          ) : (
            <Text>{row.trip_count} trips</Text>
          );
        }
        return (
          <Stack2>
            <Text>
              {row.unpaid_days}
              <Text5> of {sheet.days_in_month}</Text5>
            </Text>
            {row.unpaid_days > 0 && (
              <Text3>
                {row.absent_days} absent · {row.leave_days} leave
              </Text3>
            )}
            {row.unmarked_days > 0 && (
              <StyledBadge variant="warning-subtle">
                {row.unmarked_days} not marked
              </StyledBadge>
            )}
          </Stack2>
        );
      },
    },
    {
      key: "attendance_cut",
      header: "Attendance Cut",
      align: "right",
      cell: (row) =>
        // No per-day cut applies to a PER_TRIP driver at all — the trip
        // count already reflects however much they drove.
        row.pay_type === "PER_TRIP" || row.monthly_salary == null || row.attendance_cut === 0 ? (
          <Text5>—</Text5>
        ) : (
          <Money value={row.attendance_cut} />
        ),
    },
    {
      key: "advances",
      header: "Advances",
      align: "right",
      cell: (row) =>
        row.advances === 0 ? (
          <Text5>—</Text5>
        ) : (
          <Money value={row.advances} />
        ),
    },
    {
      key: "deductions",
      header: "Deductions",
      align: "right",
      cell: (row) =>
        row.deductions === 0 ? (
          <Text5>—</Text5>
        ) : (
          <Money value={row.deductions} />
        ),
    },
    {
      key: "net_pay",
      header: "Net Pay",
      align: "right",
      mobile: "trailing",
      cell: (row) =>
        row.net_pay == null ? (
          <Text5>—</Text5>
        ) : (
          <Stack3>
            <StyledMoney
              value={row.net_pay}
              tone={row.net_pay < 0 ? "negative" : "neutral"}
            />
            {row.owed_from_last_month > 0 && (
              <Text5>
                incl. <Money value={row.owed_from_last_month} /> owed from last month
              </Text5>
            )}
            {row.is_settled && (
              <StyledBadge2 variant="success-subtle">
                Paid
              </StyledBadge2>
            )}
          </Stack3>
        ),
    },
  ];

  const rowActions: RowAction<SalaryRow>[] = [
    {
      key: "add-advance",
      label: "Add advance",
      icon: <HandCoinsIcon size={14} />,
      onClick: (row) => setAdvanceDriver(row),
      disabled: (row) => row.is_settled,
      disabledTooltip: "This month is settled — undo it first to add an advance",
    },
  ];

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

  const setSalariesButton = unsalaried.length > 0 && (
    <Button variant="outline" size="sm" disabled={fetching} onClick={() => setSettingSalaries(true)}>
      Set salaries
    </Button>
  );

  if (isMobile) {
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
        {advanceDriver && (
          <AddAdvanceModal
            driverId={advanceDriver.driver_id}
            driverName={advanceDriver.name}
            month={sheet.month}
            onClose={() => setAdvanceDriver(null)}
            onSaved={() => fetchSheet(sheet.month)}
          />
        )}
      </PhoneStack>
    );
  }

  return (
    <Box5>
      <PageHeader title="Salaries" description={DESCRIPTION} />

      <Grid data-testid="salaries-summary">
        <StatCard
          loading={fetching}
          title="Monthly Salaries"
          value={<Money value={totals.monthly_salary} />}
          icon={<WalletIcon size={18} />}
        />
        <StatCard
          loading={fetching}
          title="Attendance Cuts"
          value={<Money value={totals.attendance_cut} />}
          icon={<AlertTriangleIcon size={18} />}
        />
        <StatCard
          loading={fetching}
          title="Advances & Deductions"
          value={<Money value={totals.advances + totals.deductions} />}
          subtext={
            <>
              <Money value={totals.advances} /> advances · <Money value={totals.deductions} /> other
            </>
          }
          icon={<HandCoinsIcon size={18} />}
        />
        <StatCard
          loading={fetching}
          title="Net Payable"
          value={<Money value={totals.net_pay} />}
          subtext={
            totals.owed_from_last_month > 0 ? (
              <>
                {sheet.is_provisional && "So far this month · "}
                incl. <Money value={totals.owed_from_last_month} /> owed from last month
              </>
            ) : sheet.is_provisional ? (
              "So far this month"
            ) : undefined
          }
          icon={<WalletIcon size={18} />}
          tone="positive"
        />
      </Grid>

      <Box6 className="ss-panel">
        <Row7>
          <Row8>
            <StyledStepper
              previousLabel="Previous month"
              nextLabel="Next month"
              onPrevious={() => fetchSheet(addMonths(sheet.month, -1))}
              onNext={() => fetchSheet(addMonths(sheet.month, 1))}
              nextDisabled={sheet.month >= currentMonth}
              disabled={fetching}
            >
              {/* One month control: the label opens the months. */}
              <MonthLabel
                type="button"
                ref={setMonthAnchor}
                data-testid="salaries-month-input"
                aria-label={`Choose month, ${formatMonth(sheet.month)} selected`}
                aria-haspopup="dialog"
                aria-expanded={monthsOpen}
                disabled={fetching}
                onClick={() => setMonthsOpen((open) => !open)}
              >
                <Text7>{formatMonth(sheet.month)}</Text7>
              </MonthLabel>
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
            </StyledStepper>
          </Row8>

          <Row9>
            <Box7>
              <SalariesSearchInput2
                data-testid="salaries-search-input"
                placeholder="Search driver or place..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                disabled={fetching}
                icon={<SearchIcon size={16} />}
                clearable
                clearLabel="Clear search"
              />
            </Box7>
            <Button
              variant="outline"
              size="sm"
              data-testid="salaries-export-btn"
              disabled={fetching || exporting || sheet.drivers.length === 0}
              onClick={exportSheet}
              icon={<DownloadIcon size={16} />}
            >
              {exporting ? "Preparing…" : "Export"}
            </Button>
          </Row9>
        </Row7>

        <Box8>
          {exportError && <Paragraph2>{exportError}</Paragraph2>}
          {error && <Paragraph2>{error}</Paragraph2>}

          {sheet.is_provisional && (
            <Paragraph4>
              {`${formatMonth(sheet.month)} isn't over yet. Absences and advances recorded later this month will change these figures.`}
            </Paragraph4>
          )}
          {totals.drivers_without_salary > 0 && (
            <Paragraph5>
              {totals.drivers_without_salary}{" "}
              {totals.drivers_without_salary === 1 ? "driver has" : "drivers have"} no pay worked out (no salary set, or
              no trips entered) and {totals.drivers_without_salary === 1 ? "is" : "are"} left out of the totals. Open a
              driver to set one, or set several together.
            </Paragraph5>
          )}
          {setSalariesButton}

          {emptyState ?? (
            <>
              {/* Seven columns need more room than a tablet leaves beside the
                  sidebar, so below lg the sheet is the same slim list as on a
                  phone rather than a table that scrolls sideways. */}
              <Box9>
                <SalaryMobileList
                  rows={rows}
                  onOpen={setOpenDriverId}
                  onAddAdvance={setAdvanceDriver}
                />
              </Box9>
              <Box10>
                <DataTable
                  columns={columns}
                  data={rows}
                  rowKey={(row) => String(row.driver_id)}
                  loading={fetching}
                  rowClickable
                  onRowClick={(row) => setOpenDriverId(row.driver_id)}
                  rowActions={rowActions}
                />
              </Box10>
            </>
          )}
        </Box8>
      </Box6>

      {driverModal}
      {advanceDriver && (
        <AddAdvanceModal
          driverId={advanceDriver.driver_id}
          driverName={advanceDriver.name}
          month={sheet.month}
          onClose={() => setAdvanceDriver(null)}
          onSaved={() => fetchSheet(sheet.month)}
        />
      )}
    </Box5>
  );
}
