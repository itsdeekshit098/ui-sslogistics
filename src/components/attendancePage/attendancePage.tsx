"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { CalendarIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, SearchIcon, UndoIcon, UsersIcon, XIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { addDays, todayInIndia } from "@/lib/dateOnly";
import { formatMonth } from "@/lib/format";
import { isAdmin } from "@/lib/routePermissions";
import { Button } from "@ui/components/button";
import { PageHeader } from "@ui/patterns/pageHeader";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Tabs } from "@ui/components/tabs";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { EmptyState } from "@ui/patterns/emptyState";
import { ErrorState } from "@ui/patterns/errorState";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { AttendanceDayList } from "./attendanceDayList";
import { AttendanceMonthView } from "./attendanceMonthView";
import { AttendanceRollCall } from "./attendanceRollCall";
import {
  SHIFTS,
  type AttendanceDay,
  type AttendanceFilter,
  type AttendanceMark,
  type AttendanceMonth,
  type SaveAttendancePayload,
} from "./attendancePage.types";
import {
  fullDayFor,
  addMonths,
  formatDayLabel,
  formatMonthShort,
  formatWeekday,
  isFullDay,
  isMarked,
  matchesFilter,
  sameMark,
} from "./attendancePage.utils";
import { AttendanceDateInput, AttendanceMonthInput, AttendanceSaveBar, AttendanceSaveBar2, AttendanceSaveBtn, AttendanceSearchInput, Box10, Box11, Box2, Box3, Box4, Box5, Box6, Box7, Box8, Box9, Paragraph2, Paragraph3, Paragraph4, Paragraph5, Pressable, Row, Row10, Row11, Row12, Row13, Row14, Row15, Row16, Row17, Row2, Row3, Row4, Row5, Row6, Row7, Row8, Row9, StyledAlertTriangleIcon, StyledButton, StyledButton2, StyledDownloadIcon, StyledSearchIcon, StyledSegmentedControl, Text10, Text2, Text3, Text4, Text5, Text6, Text7, Text8, Text9 } from "./attendancePage.styled";

const ConfirmModal = dynamic(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal), {
  ssr: false,
});

// Only opened from a row, and only for admins.
const ShiftCountModal = dynamic(
  () => import("./shiftCountModal").then((m) => m.ShiftCountModal),
  { ssr: false },
);

type View = "day" | "month";

const VIEW_TABS = [
  { key: "day", label: "Daily marking" },
  { key: "month", label: "Monthly register" },
];

async function readJson<T>(res: Response, fallback: string): Promise<T> {
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) throw new Error(json?.error || fallback);
  return json.data as T;
}

export function AttendancePage() {
  const { userRole, loading: authLoading } = useAuth();
  const isMobile = useIsMobile();
  // Wages are worked out from the export, so it is offered to admins only.
  const canExport = isAdmin(userRole);
  // Who runs which shifts is part of marking, so the same roles that may mark
  // may change it.
  const canSetShifts = isAdmin(userRole);

  const [day, setDay] = useState<AttendanceDay | null>(null);
  // The working copy. `day` stays as the server last returned it, so the
  // difference between the two is exactly what a save has to send.
  const [marks, setMarks] = useState<Record<number, AttendanceMark>>({});
  const [dayLoading, setDayLoading] = useState(true);
  const [dayError, setDayError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const [view, setView] = useState<View>("day");
  const [month, setMonth] = useState<string | null>(null);
  const [monthData, setMonthData] = useState<AttendanceMonth | null>(null);
  const [monthLoading, setMonthLoading] = useState(false);
  const [monthError, setMonthError] = useState<string | null>(null);

  const [filter, setFilter] = useState<AttendanceFilter>("all");
  const [search, setSearch] = useState("");
  // Phones keep the search field folded behind an icon so the pinned header
  // stays short; desktop always shows it.
  const [searchOpen, setSearchOpen] = useState(false);
  const [shiftCountDriver, setShiftCountDriver] = useState<AttendanceDay["drivers"][number] | null>(
    null,
  );

  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // A date change that would drop unsaved marks waits here for a confirm.
  const [pendingDate, setPendingDate] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const applyDay = useCallback((next: AttendanceDay) => {
    setDay(next);
    setMarks(
      Object.fromEntries(
        next.drivers.map((d) => [d.driver_id, { shifts: d.shifts, status: d.status }]),
      ),
    );
  }, []);

  // Tapping "next day" (or month) quickly fires overlapping requests, and a
  // slow early one can land after a fast later one. Each fetch takes a
  // ticket; only the newest is allowed to touch the screen.
  const dayTicket = useRef(0);
  const monthTicket = useRef(0);

  const fetchDay = useCallback(
    async (date?: string) => {
      const ticket = ++dayTicket.current;
      try {
        setDayLoading(true);
        setDayError(null);
        setSaveError(null);
        setJustSaved(false);
        const res = await fetch(`/api/driver-attendance${date ? `?date=${date}` : ""}`);
        const next = await readJson<AttendanceDay>(res, "Failed to load attendance");
        if (ticket === dayTicket.current) applyDay(next);
      } catch (err) {
        if (ticket === dayTicket.current) {
          setDayError(err instanceof Error ? err.message : "Network error");
        }
      } finally {
        if (ticket === dayTicket.current) setDayLoading(false);
      }
    },
    [applyDay],
  );

  const fetchMonth = useCallback(async (target: string) => {
    const ticket = ++monthTicket.current;
    try {
      setMonthLoading(true);
      setMonthError(null);
      const res = await fetch(`/api/driver-attendance?month=${target}`);
      const next = await readJson<AttendanceMonth>(res, "Failed to load the register");
      if (ticket === monthTicket.current) setMonthData(next);
    } catch (err) {
      if (ticket === monthTicket.current) {
        setMonthError(err instanceof Error ? err.message : "Network error");
      }
    } finally {
      if (ticket === monthTicket.current) setMonthLoading(false);
    }
  }, []);

  // The "saved" note clears itself, so it reads as a confirmation rather
  // than a permanent label.
  useEffect(() => {
    if (!justSaved) return;
    const timer = setTimeout(() => setJustSaved(false), 3000);
    return () => clearTimeout(timer);
  }, [justSaved]);

  const initialFetchDone = useRef(false);
  useEffect(() => {
    if (!authLoading && !initialFetchDone.current) {
      initialFetchDone.current = true;
      fetchDay();
    }
  }, [authLoading, fetchDay]);

  // The server's `today` is only as fresh as the last load. A page left open
  // past midnight would keep treating yesterday as today — "next day" stayed
  // disabled until a reload. The device clock (read in IST, once a minute and
  // whenever the tab comes back) can only move it forward, never back, so the
  // server still decides what may be edited.
  const [clockToday, setClockToday] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setClockToday(todayInIndia());
    const timer = setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  const today = day ? (clockToday && clockToday > day.today ? clockToday : day.today) : "";

  const drivers = useMemo(() => day?.drivers ?? [], [day]);
  const markOf = useCallback(
    (driverId: number): AttendanceMark => marks[driverId] ?? { shifts: [], status: null },
    [marks],
  );

  const dirty = useMemo(
    () => drivers.filter((d) => !sameMark(markOf(d.driver_id), d)),
    [drivers, markOf],
  );

  const counts = useMemo(() => {
    const all = drivers.map((d) => markOf(d.driver_id));
    return {
      total: all.length,
      unmarked: all.filter((m) => !isMarked(m)).length,
      // A PER_TRIP driver's shift-less "Present" still counts as present.
      present: all.filter((m) => m.shifts.length > 0 || m.status === "PRESENT").length,
      absent: all.filter((m) => m.status === "ABSENT").length,
      leave: all.filter((m) => m.status === "LEAVE").length,
      holiday: all.filter((m) => m.status === "HOLIDAY").length,
      // Full day is per driver: a two-shift driver on A + B counts here.
      fullDay: drivers.filter((d) => isFullDay(markOf(d.driver_id), d.shift_count)).length,
      shift: Object.fromEntries(
        SHIFTS.map((s) => [s, all.filter((m) => m.shifts.includes(s)).length]),
      ) as Record<(typeof SHIFTS)[number], number>,
      // How many drivers run each shift at all, so a filter for a shift
      // nobody works can be left out rather than showing an empty list.
      rostered: Object.fromEntries(
        SHIFTS.map((s, i) => [s, drivers.filter((d) => d.shift_count > i).length]),
      ) as Record<(typeof SHIFTS)[number], number>,
    };
  }, [drivers, markOf]);

  const query = search.trim().toLowerCase();
  const matchesSearch = useCallback(
    (d: { name: string; place: string | null }) =>
      !query || d.name.toLowerCase().includes(query) || (d.place ?? "").toLowerCase().includes(query),
    [query],
  );

  const visibleDrivers = useMemo(
    () => drivers.filter((d) => matchesFilter(markOf(d.driver_id), filter) && matchesSearch(d)),
    [drivers, markOf, filter, matchesSearch],
  );

  const visibleMonth = useMemo(
    () => monthData && { ...monthData, drivers: monthData.drivers.filter(matchesSearch) },
    [monthData, matchesSearch],
  );

  const copyableFromYesterday = useMemo(
    () =>
      drivers.filter((d) => !isMarked(markOf(d.driver_id)) && d.previous && isMarked(d.previous))
        .length,
    [drivers, markOf],
  );

  const editable = !!day?.editable && !saving;

  const setMark = (driverId: number, mark: AttendanceMark) => {
    setJustSaved(false);
    setMarks((prev) => ({ ...prev, [driverId]: mark }));
  };

  /** Applies a mark to every driver still unmarked; `pick` may skip one by returning null. */
  const fillUnmarked = (pick: (driver: AttendanceDay["drivers"][number]) => AttendanceMark | null) => {
    setJustSaved(false);
    setMarks((prev) => {
      const next = { ...prev };
      for (const driver of drivers) {
        if (isMarked(prev[driver.driver_id] ?? { shifts: [], status: null })) continue;
        const mark = pick(driver);
        if (mark) next[driver.driver_id] = mark;
      }
      return next;
    });
  };

  const discard = () => {
    if (day) applyDay(day);
    setSaveError(null);
  };

  const save = async () => {
    if (!day || dirty.length === 0) return;
    // Takes a ticket like a day load does: whichever of "save" and "load
    // another day" was asked for last is the one allowed to fill the screen.
    const ticket = ++dayTicket.current;
    setSaving(true);
    setSaveError(null);
    try {
      const payload: SaveAttendancePayload = {
        date: day.date,
        entries: dirty.map((d) => ({ driver_id: d.driver_id, ...markOf(d.driver_id) })),
      };
      const res = await fetch("/api/driver-attendance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const stored = await readJson<AttendanceDay>(res, "Failed to save attendance");
      if (ticket !== dayTicket.current) return;
      applyDay(stored);
      // The register's totals are now stale. If it is the view on screen,
      // reload it now — clearing it alone left its spinner turning forever,
      // because the register only loads when its tab is opened. Otherwise
      // drop it, and it reloads the next time the tab opens.
      if (view === "month") void fetchMonth(month ?? day.date.slice(0, 7));
      else setMonthData(null);
      setJustSaved(true);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Network error");
    } finally {
      setSaving(false);
    }
  };

  const exportMonth = async (target: string) => {
    setExporting(true);
    setExportError(null);
    try {
      const res = await fetch(`/api/driver-attendance/export?month=${target}`);
      if (!res.ok) throw new Error("Export failed");
      const url = window.URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `driver_attendance_${target}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setExportError("Couldn't download the export. Try again.");
    } finally {
      setExporting(false);
    }
  };

  const goToDate = (date: string) => {
    // Not while a save is in flight: its response would land on top of the
    // day being opened.
    if (!day || saving || date > today) return;
    if (dirty.length > 0) {
      setPendingDate(date);
      return;
    }
    setView("day");
    setFilter("all");
    void fetchDay(date);
  };

  const openMonth = (target: string) => {
    setMonth(target);
    void fetchMonth(target);
  };

  const changeView = (next: string) => {
    setView(next as View);
    if (next !== "month" || !day) return;
    const target = month ?? day.date.slice(0, 7);
    if (monthData?.month !== target) openMonth(target);
  };

  if (authLoading || (dayLoading && !day)) return <PageSkeleton variant="admin" />;
  if (!day) {
    return (
      <ErrorState
        title="Couldn't load attendance"
        description={dayError ?? undefined}
        onRetry={() => fetchDay()}
      />
    );
  }

  const isToday = day.date === today;
  const activeMonth = month ?? day.date.slice(0, 7);

  const filterItems: { key: AttendanceFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: counts.total },
    { key: "unmarked", label: isMobile ? "Left" : "Not marked", count: counts.unmarked },
    // A shift no driver runs is dropped: with everyone on two shifts, a "C 0"
    // chip would read as nobody having been marked for it.
    ...SHIFTS.filter((s) => counts.rostered[s] > 0).map((s) => ({
      key: s as AttendanceFilter,
      label: s,
      count: counts.shift[s],
    })),
    { key: "off", label: "Off", count: counts.absent + counts.leave },
    // Dropped entirely when nobody's on holiday — not a chip anyone needs to
    // see "Holiday 0" for on a normal day.
    ...(counts.holiday > 0 ? [{ key: "holiday" as AttendanceFilter, label: "Holiday", count: counts.holiday }] : []),
  ];

  const dateStepper = (
    <Row>
      <StyledButton
        variant="outline"
        size="sm"
        onClick={() => goToDate(addDays(day.date, -1))}
        disabled={saving}
        aria-label="Previous day"
      >
        <ChevronLeftIcon size={16} />
      </StyledButton>
      {/* The label doubles as the date picker: a transparent native input
          sits over it, so a tap opens the platform calendar. */}
      <Box2 forwardedAs="label">
        {isMobile ? (
          // Two short lines instead of one long one, so the stepper, search
          // and Day/Month switch all fit a 360px-wide phone.
          <>
            <Text2>
              {formatDayLabel(day.date).split(", ")[1]}
            </Text2>
            <Text3>
              {isToday ? "Today" : formatWeekday(day.date)}
            </Text3>
          </>
        ) : (
          <Text4>
            {isToday
              ? `Today, ${formatDayLabel(day.date).split(", ")[1]}`
              : formatDayLabel(day.date)}
          </Text4>
        )}
        <AttendanceDateInput
          type="date"
          data-testid="attendance-date-input"
          aria-label="Choose date"
          value={day.date}
          max={today}
          disabled={saving}
          onChange={(e) => e.target.value && goToDate(e.target.value)}
        />
      </Box2>
      <StyledButton
        variant="outline"
        size="sm"
        onClick={() => goToDate(addDays(day.date, 1))}
        disabled={isToday || saving}
        aria-label="Next day"
      >
        <ChevronRightIcon size={16} />
      </StyledButton>
      {!isToday && (
        <StyledButton2
          variant="ghost"
          size="sm"
          disabled={saving}
          onClick={() => goToDate(today)}
        >
          Today
        </StyledButton2>
      )}
    </Row>
  );

  const monthStepper = (
    <Row>
      <StyledButton
        variant="outline"
        size="sm"
        onClick={() => openMonth(addMonths(activeMonth, -1))}
        disabled={saving}
        aria-label="Previous month"
      >
        <ChevronLeftIcon size={16} />
      </StyledButton>
      <Text5>
        {isMobile ? formatMonthShort(activeMonth) : formatMonth(activeMonth)}
      </Text5>
      <StyledButton
        variant="outline"
        size="sm"
        onClick={() => openMonth(addMonths(activeMonth, 1))}
        disabled={saving || activeMonth >= today.slice(0, 7)}
        aria-label="Next month"
      >
        <ChevronRightIcon size={16} />
      </StyledButton>
    </Row>
  );

  const bulkActions = day.editable && counts.unmarked > 0 && (
    <>
      <Button
        variant="outline"
        size="sm"
        data-testid="attendance-fill-full-day"
        disabled={saving}
        onClick={() =>
          fillUnmarked((d) =>
            d.pay_type === "PER_TRIP" ? { shifts: [], status: "PRESENT" } : fullDayFor(d.shift_count),
          )
        }
      >
        {isMobile ? "Full day" : "Mark full day"}
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={saving}
        onClick={() => fillUnmarked(() => ({ shifts: [], status: "ABSENT" }))}
      >
        {isMobile ? "Absent" : "Mark absent"}
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={saving || copyableFromYesterday === 0}
        onClick={() => fillUnmarked((d) => (d.previous && isMarked(d.previous) ? d.previous : null))}
      >
        {isMobile ? "As yesterday" : "Copy yesterday"}
      </Button>
    </>
  );

  const readOnlyNote = !day.editable && (
    <Paragraph2>
      Only an admin can mark attendance.
    </Paragraph2>
  );

  const dayBody =
    drivers.length === 0 ? (
      <EmptyState
        title="No drivers yet"
        description="Add drivers on the Drivers page to start marking attendance."
        icon={UsersIcon}
      />
    ) : visibleDrivers.length === 0 ? (
      <EmptyState
        title={filter === "unmarked" && !search ? "Everyone is marked" : "No drivers here"}
        description={
          filter === "unmarked" && !search
            ? "Every driver has a mark for this day."
            : "No drivers match this filter."
        }
        icon={SearchIcon}
      />
    ) : (
      <AttendanceDayList
        drivers={visibleDrivers}
        marks={marks}
        editable={editable}
        isMobile={isMobile}
        onChange={setMark}
        onEditShiftCount={canSetShifts ? setShiftCountDriver : undefined}
      />
    );

  const monthBody = monthError ? (
    <ErrorState
      title="Couldn't load the register"
      description={monthError}
      onRetry={() => fetchMonth(activeMonth)}
    />
  ) : !monthData ? (
    <LoadingOverlay busy label="Loading…">
      <Box3 />
    </LoadingOverlay>
  ) : !visibleMonth || visibleMonth.drivers.length === 0 ? (
    <EmptyState
      title={query ? "No drivers found" : "Nothing marked"}
      description={
        query ? "No driver matches this search." : "No attendance has been marked in this month."
      }
      icon={query ? SearchIcon : CalendarIcon}
    />
  ) : (
    <LoadingOverlay busy={monthLoading}>
      <AttendanceMonthView data={visibleMonth} isMobile={isMobile} onOpenDay={goToDate} />
    </LoadingOverlay>
  );

  const searchField = (
    <Box4>
      <StyledSearchIcon
        size={16}
      />
      <AttendanceSearchInput
        data-testid="attendance-search-input"
        placeholder="Search driver or place..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        disabled={saving}
        // Phones open the field from the search icon, so focus goes with it.
        autoFocus={isMobile}
      />
      {search && (
        <Row2
          type="button"
          aria-label="Clear search"
          disabled={saving}
          onClick={() => setSearch("")}
        >
          <XIcon size={16} />
        </Row2>
      )}
    </Box4>
  );

  const exportButton = canExport && (
    <Button
      variant="outline"
      size="sm"
      data-testid="attendance-export-btn"
      disabled={
        saving || exporting || monthLoading || !monthData || monthData.drivers.length === 0
      }
      onClick={() => exportMonth(activeMonth)}
    >
      <StyledDownloadIcon size={16} />
      {exporting ? "Preparing…" : "Export for wages"}
    </Button>
  );

  return (
    <Box5>
      <PageHeader title="Attendance" description="Who drove which shift, day by day." />

      {isMobile ? (
        <Box6>
          {/* Pinned while the list scrolls: where you are, how far along,
              and the counts — which are also the filter. */}
          {/* -top-4 / -mt-4: the scrolling <main> has 1rem of padding, and a
              sticky child is held inside that padding — at top-0 the list
              showed through a 16px gap above this bar. */}
          <Box7>
            {/* Search opens in place of this row rather than adding one
                below it, so the header keeps its height and the list
                doesn't jump. */}
            {searchOpen ? (
              <Row3>
                {searchField}
                <Pressable
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setSearch("");
                    setSearchOpen(false);
                  }}
                >
                  Cancel
                </Pressable>
              </Row3>
            ) : (
              <Row4>
                {view === "day" ? dateStepper : monthStepper}
                <Row5>
                  <Row6
                    type="button"
                    aria-label="Search drivers"
                    disabled={saving}
                    onClick={() => setSearchOpen(true)}
                  >
                    <SearchIcon size={18} />
                  </Row6>
                  <StyledSegmentedControl
                    idPrefix="attendance-view"
                    items={[
                      { key: "day", label: "Day" },
                      { key: "month", label: "Month" },
                    ]}
                    value={view}
                    onValueChange={changeView}
                    disabled={saving}
                  />
                </Row5>
              </Row4>
            )}

            {view === "day" && (
              <>
                <AttendanceRollCall
                  compact
                  counts={counts}
                  filter={filter}
                  onFilter={setFilter}
                  disabled={saving}
                />
                {/* The same control as Day / Month, stretched edge to edge. Cells
                    share the row evenly while they fit; the seventh chip
                    (Holiday, only on a day someone is off) can push past
                    a narrow screen, so the row scrolls rather than
                    squeezing a label into its neighbour. */}
                <Row7
                  idPrefix="attendance-filter"
                  items={filterItems}
                  value={filter}
                  onValueChange={(key) => setFilter(key as AttendanceFilter)}
                  disabled={saving}
                />
              </>
            )}
          </Box7>

          {view === "day" ? (
            <LoadingOverlay busy={dayLoading}>
              <Box6>
                {dayError && <Paragraph3>{dayError}</Paragraph3>}
                {readOnlyNote}
                {bulkActions && (
                  <Row8>
                    <Text6>{counts.unmarked} left</Text6>
                    {bulkActions}
                  </Row8>
                )}
                {dayBody}
              </Box6>
            </LoadingOverlay>
          ) : (
            <Box6>
              {exportButton && (
                <Row9>
                  {exportError && <Text7>{exportError}</Text7>}
                  {exportButton}
                </Row9>
              )}
              {monthBody}
            </Box6>
          )}
        </Box6>
      ) : (
        <>
          {view === "day" && (
            <Box8>
              <AttendanceRollCall
                counts={counts}
                filter={filter}
                onFilter={setFilter}
                disabled={saving}
              />
            </Box8>
          )}

          <Box9 className="ss-panel">
            <Box10>
              <Tabs
                idPrefix="attendance"
                items={VIEW_TABS.map((tab) => ({ ...tab, disabled: saving }))}
                value={view}
                onValueChange={changeView}
              />
            </Box10>

            {view === "day" ? (
              <>
                <Row10>
                  {dateStepper}
                  {bulkActions ? (
                    <Row11>
                      <Text8>
                        {counts.unmarked} unmarked:
                      </Text8>
                      {bulkActions}
                    </Row11>
                  ) : (
                    readOnlyNote
                  )}
                </Row10>
                <Row10>
                  <SegmentedControl
                    idPrefix="attendance-filter"
                    items={filterItems}
                    value={filter}
                    onValueChange={(key) => setFilter(key as AttendanceFilter)}
                    disabled={saving}
                  />
                  {searchField}
                </Row10>
                {dayError && <Paragraph4>{dayError}</Paragraph4>}
                <LoadingOverlay busy={dayLoading}>{dayBody}</LoadingOverlay>
              </>
            ) : (
              <>
                <Row10>
                  <Row12>
                    {monthStepper}
                    <AttendanceMonthInput
                      data-testid="attendance-month-input"
                      aria-label="Choose month"
                      value={activeMonth}
                      currentMonth={today.slice(0, 7)}
                      max={today.slice(0, 7)}
                      disabled={saving}
                      onValueChange={(month) => month && openMonth(month)}
                    />
                  </Row12>
                  <Row13>
                    {exportError && <Text7>{exportError}</Text7>}
                    {searchField}
                    {exportButton}
                  </Row13>
                </Row10>
                <Box11>{monthBody}</Box11>
              </>
            )}
          </Box9>
        </>
      )}

      {/* Outside the panel on purpose: the panel clips overflow, which would
          stop this from sticking to the bottom of the scrolling page. */}
      {dirty.length > 0 ? (
        isMobile ? (
          // Phones: a small floating pair in the thumb corner instead of a
          // bar across the list. Discard is the
          // quiet icon and asks first, since one tap could undo a whole
          // day's marking.
          <AttendanceSaveBar
            data-testid="attendance-save-bar"
          >
            {saveError && (
              <Text9
                role="alert"
              >
                {saveError}
              </Text9>
            )}
            <Row14>
              <Row15
                type="button"
                aria-label={`Discard ${dirty.length} unsaved ${dirty.length === 1 ? "change" : "changes"}`}
                onClick={() => setConfirmDiscard(true)}
                disabled={saving}
              >
                <UndoIcon size={18} />
              </Row15>
              <AttendanceSaveBtn
                data-testid="attendance-save-btn"
                onClick={save}
                disabled={saving}
              >
                <CheckIcon size={18} />
                {saving ? "Saving…" : <>Save {dirty.length} {dirty.length === 1 ? "change" : "changes"}</>}
              </AttendanceSaveBtn>
            </Row14>
          </AttendanceSaveBar>
        ) : (
          <AttendanceSaveBar2
            data-testid="attendance-save-bar"
          >
            <Text8>
              {dirty.length} unsaved {dirty.length === 1 ? "change" : "changes"} for{" "}
              {formatDayLabel(day.date)}
            </Text8>
            {saveError && (
              <Text10 role="alert">
                {saveError}
              </Text10>
            )}
            <Row3>
              <Button variant="ghost" onClick={discard} disabled={saving}>
                Discard
              </Button>
              <Button data-testid="attendance-save-btn" onClick={save} disabled={saving}>
                {saving ? "Saving…" : "Save attendance"}
              </Button>
            </Row3>
          </AttendanceSaveBar2>
        )
      ) : (
        justSaved &&
        (isMobile ? (
          // Where the Save button just was — at the end of a 60-row list
          // nobody would see it.
          <Row16>
            <Row17
              role="status"
            >
              <CheckIcon size={18} />
              Saved
            </Row17>
          </Row16>
        ) : (
          <Paragraph5 role="status">
            Attendance saved for {formatDayLabel(day.date)}.
          </Paragraph5>
        ))
      )}

      <ConfirmModal
        isOpen={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setConfirmDiscard(false);
          discard();
        }}
        title="Discard unsaved changes?"
        description={`${dirty.length} ${dirty.length === 1 ? "change" : "changes"} for ${formatDayLabel(day.date)} will be lost.`}
        confirmText="Discard"
        icon={<StyledAlertTriangleIcon size={24} />}
      />

      <ConfirmModal
        isOpen={pendingDate !== null}
        onClose={() => setPendingDate(null)}
        onConfirm={() => {
          const target = pendingDate;
          setPendingDate(null);
          if (!target) return;
          // Drop the marks now, not when the new day arrives — until then
          // the Save button would still offer what was just discarded.
          discard();
          setView("day");
          setFilter("all");
          void fetchDay(target);
        }}
        title="Discard unsaved changes?"
        description={`${dirty.length} ${dirty.length === 1 ? "change" : "changes"} for ${formatDayLabel(day.date)} have not been saved.`}
        confirmText="Discard"
        icon={<StyledAlertTriangleIcon size={24} />}
      />

      <ShiftCountModal
        driver={shiftCountDriver}
        month={day.date.slice(0, 7)}
        onClose={() => setShiftCountDriver(null)}
        onSaved={() => {
          // The count changes what a full day is, so both views are stale.
          void fetchDay(day.date);
          if (monthData) void fetchMonth(monthData.month);
        }}
      />
    </Box5>
  );
}
