"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { callApi, downloadFile } from "@/lib/callApi";
import { lazyModal } from "@/lib/lazyModal";
import { CalendarIcon, SearchIcon, UsersIcon, DownloadIcon } from "@ui/icons";
import { ActionBar } from "@ui/mobile/actionBar";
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
import { RowsSkeleton } from "@/components/rowsSkeleton";
import { AttendanceDayList } from "./attendanceDayList";
import { AttendanceMonthView } from "./attendanceMonthView";
import { AttendanceRollCall } from "./attendanceRollCall";
import { PhoneBulkCard, PhoneDayCard, PhoneFilterChips, PhoneMonthHead } from "./attendancePhone";
import { DaySub, DayTitle, PhoneExport, Root as PhoneRoot } from "./attendancePhone.styled";
import {
  PhoneDayCardSkeleton,
  PhoneDayListSkeleton,
  PhoneFiltersSkeleton,
  PhoneMonthListSkeleton,
} from "./attendancePhoneSkeleton";
import { PhoneBarSlot } from "@ui/components/floatingActionButton";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { Spinner } from "@ui/components/spinner";
import {
  SHIFTS,
  type AttendanceDay,
  type AttendanceFilter,
  type AttendanceMark,
  type AttendanceMonth,
  type SaveAttendancePayload,
  type ShiftCount,
} from "./attendancePage.types";
import {
  fullDayFor,
  addMonths,
  daysAgoLabel,
  formatDayLabel,
  formatMonthShort,
  formatWeekday,
  isFullDay,
  isMarked,
  matchesFilter,
  sameMark,
} from "./attendancePage.utils";
import { Calendar } from "@ui/components/datePicker";
import { Popover } from "@ui/components/popover";
import { DateLabel, AttendanceMonthInput, AttendanceSaveBar2, AttendanceSearchInput, Box10, Box11, Box4, Box5, Box8, Box9, Paragraph2, Paragraph3, Paragraph4, Paragraph5, Row, Row10, Row11, Row12, Row13, Row3, StyledAlertTriangleIcon, StyledButton2, StyledSegmentedControl, Text10, Text2, Text3, Text4, Text5, Text7, Text8, StyledStepper } from "./attendancePage.styled";

const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

// Only opened from a row, and only for admins.
const ShiftCountModal = lazyModal(
  () => import("./shiftCountModal").then((m) => m.ShiftCountModal),
  ({ driver }) => driver != null,
);

type View = "day" | "month";

const NO_COUNTS = {
  total: 0,
  present: 0,
  absent: 0,
  leave: 0,
  holiday: 0,
  unmarked: 0,
  shift: { A: 0, B: 0, C: 0 },
};

const VIEW_TABS = [
  { key: "day", label: "Daily marking" },
  { key: "month", label: "Monthly register" },
];

export function AttendancePage() {
  // A driver's Home opens the register (`?view=month`), not today's marking.
  const opensOnMonth = useSearchParams()?.get("view") === "month";
  const { userRole, loading: authLoading } = useAuth();
  const isMobile = useIsMobile();
  // Wages are worked out from the export, so it is offered to admins only.
  const canExport = isAdmin(userRole);
  // A driver is sent only their own row, so there is nobody to search for or
  // filter, and the page speaks to them.
  const own = userRole === "driver";
  const heading = own
    ? { title: "My attendance", description: "Your days, as the office marked them." }
    : { title: "Attendance", description: "Who drove which shift, day by day." };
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

  const [view, setView] = useState<View>(opensOnMonth ? "month" : "day");
  const [month, setMonth] = useState<string | null>(null);
  const [monthData, setMonthData] = useState<AttendanceMonth | null>(null);
  const [monthLoading, setMonthLoading] = useState(false);
  const [monthError, setMonthError] = useState<string | null>(null);

  const [filter, setFilter] = useState<AttendanceFilter>("all");
  const [search, setSearch] = useState("");
  // Phones keep the search field folded behind an icon so the pinned header
  // stays short; desktop always shows it.
  const [shiftCountDriver, setShiftCountDriver] = useState<{
    driver_id: number;
    name: string;
    shift_count: ShiftCount;
  } | null>(null);

  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const [calendarOpen, setCalendarOpen] = useState(false);
  const [dateAnchor, setDateAnchor] = useState<HTMLButtonElement | null>(null);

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

  // Sends the request and fills the screen when it answers. It sets no state
  // before that, so the first load can run from an effect.
  const requestDay = useCallback(
    (date?: string) => {
      const ticket = ++dayTicket.current;
      return callApi<AttendanceDay>(`/api/driver-attendance${date ? `?date=${date}` : ""}`, {
        fallbackError: "Failed to load attendance",
      }).then((result) => {
        // A newer load or save was started meanwhile: let that one fill the screen.
        if (ticket !== dayTicket.current) return;
        if (result.ok) applyDay(result.data);
        else setDayError(result.error);
        setDayLoading(false);
      });
    },
    [applyDay],
  );

  // Every later load (another day, a retry) clears the old state first.
  const fetchDay = useCallback(
    (date?: string) => {
      setDayLoading(true);
      setDayError(null);
      setSaveError(null);
      setJustSaved(false);
      return requestDay(date);
    },
    [requestDay],
  );

  const fetchMonth = useCallback(async (target: string) => {
    const ticket = ++monthTicket.current;
    setMonthLoading(true);
    setMonthError(null);
    const result = await callApi<AttendanceMonth>(`/api/driver-attendance?month=${target}`, {
      fallbackError: "Failed to load the register",
    });
    if (ticket !== monthTicket.current) return;
    if (result.ok) setMonthData(result.data);
    else setMonthError(result.error);
    setMonthLoading(false);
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
      // The first load uses the initial state (loading, no errors).
      void requestDay();
      if (opensOnMonth) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the page's first fetch
        void fetchMonth(todayInIndia().slice(0, 7));
      }
    }
  }, [authLoading, requestDay, fetchMonth, opensOnMonth]);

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
    const payload: SaveAttendancePayload = {
      date: day.date,
      entries: dirty.map((d) => ({ driver_id: d.driver_id, ...markOf(d.driver_id) })),
    };
    const result = await callApi<AttendanceDay>("/api/driver-attendance", {
      method: "PUT",
      body: payload,
      fallbackError: "Failed to save attendance",
    });
    setSaving(false);
    if (!result.ok) {
      setSaveError(result.error);
      return;
    }
    if (ticket !== dayTicket.current) return;
    applyDay(result.data);
    // The register's totals are now stale. If it is the view on screen,
    // reload it now — clearing it alone left its spinner turning forever,
    // because the register only loads when its tab is opened. Otherwise
    // drop it, and it reloads the next time the tab opens.
    if (view === "month") void fetchMonth(month ?? day.date.slice(0, 7));
    else setMonthData(null);
    setJustSaved(true);
  };

  const exportMonth = async (target: string) => {
    setExporting(true);
    setExportError(null);
    const result = await downloadFile(
      `/api/driver-attendance/export?month=${target}`,
      `driver_attendance_${target}.csv`,
    );
    if (!result.ok) setExportError("Couldn't download the export. Try again.");
    setExporting(false);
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

  // First load: the page's own shape, with placeholders where the counts go.
  if (authLoading || (dayLoading && !day)) {
    if (isMobile) {
      return (
        <Box5>
          <PageHeader title={heading.title} description={heading.description} />
          <PhoneRoot>
            <PhoneBarSlot>
              <StyledSegmentedControl
                idPrefix="attendance-view"
                items={[
                  { key: "day", label: "Day" },
                  { key: "month", label: "Month" },
                ]}
                value={view}
                onValueChange={() => {}}
                disabled
              />
            </PhoneBarSlot>
            {!own && (
              <PhoneSearch label="Search drivers" active={false} onCancel={() => {}} disabled>
                {null}
              </PhoneSearch>
            )}
            <PhoneDayCardSkeleton />
            {!own && <PhoneFiltersSkeleton />}
            <PhoneDayListSkeleton />
          </PhoneRoot>
        </Box5>
      );
    }
    return (
      <Box5>
        <PageHeader title={heading.title} description={heading.description} />
        {!own && (
          <Box8>
            <AttendanceRollCall
              loading
              compact={isMobile}
              counts={NO_COUNTS}
              filter="all"
              onFilter={() => {}}
            />
          </Box8>
        )}
        <RowsSkeleton rows={8} />
      </Box5>
    );
  }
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
      // A phone has no room for the word; a wider screen says what "A" is.
      label: isMobile ? s : `Shift ${s}`,
      count: counts.shift[s],
    })),
    { key: "off", label: isMobile ? "Off" : "Absent / Leave", count: counts.absent + counts.leave },
    // Dropped entirely when nobody's on holiday — not a chip anyone needs to
    // see "Holiday 0" for on a normal day.
    ...(counts.holiday > 0 ? [{ key: "holiday" as AttendanceFilter, label: "Holiday", count: counts.holiday }] : []),
  ];
  // No figures from the day being left while the next one loads.
  const chips = dayLoading ? filterItems.map((item) => ({ ...item, count: undefined })) : filterItems;

  const dateStepper = (
    <Row>
      <StyledStepper
        previousLabel="Previous day"
        nextLabel="Next day"
        onPrevious={() => goToDate(addDays(day.date, -1))}
        onNext={() => goToDate(addDays(day.date, 1))}
        nextDisabled={isToday}
        disabled={saving}
      >
        {/* The label doubles as the date picker: tapping it opens the calendar. */}
        <DateLabel
          type="button"
          ref={setDateAnchor}
          data-testid="attendance-date-input"
          aria-label={`Choose date, ${formatDayLabel(day.date)} selected`}
          aria-haspopup="dialog"
          aria-expanded={calendarOpen}
          disabled={saving}
          onClick={() => setCalendarOpen((open) => !open)}
        >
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
        </DateLabel>
        <Popover
          open={calendarOpen && !saving}
          onOpenChange={setCalendarOpen}
          anchor={dateAnchor}
          width={288}
          minRoom={320}
        >
          <Calendar
            value={day.date}
            today={today}
            max={today}
            autoFocus
            onSelect={(date) => {
              setCalendarOpen(false);
              goToDate(date);
            }}
          />
        </Popover>
      </StyledStepper>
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
    <StyledStepper
      previousLabel="Previous month"
      nextLabel="Next month"
      onPrevious={() => openMonth(addMonths(activeMonth, -1))}
      onNext={() => openMonth(addMonths(activeMonth, 1))}
      nextDisabled={activeMonth >= today.slice(0, 7)}
      disabled={saving}
    >
      <Text5>
        {isMobile ? formatMonthShort(activeMonth) : formatMonth(activeMonth)}
      </Text5>
    </StyledStepper>
  );

  const fillFullDay = () =>
    fillUnmarked((d) =>
      d.pay_type === "PER_TRIP" ? { shifts: [], status: "PRESENT" } : fullDayFor(d.shift_count),
    );
  const fillAbsent = () => fillUnmarked(() => ({ shifts: [], status: "ABSENT" }));
  const fillYesterday = () =>
    fillUnmarked((d) => (d.previous && isMarked(d.previous) ? d.previous : null));

  // Phones: one full-width row of filters with counts; shift filters stay on desktop.
  const phoneChips = [
    { key: "all" as AttendanceFilter, label: "All", count: counts.total as number | undefined },
    { key: "unmarked" as AttendanceFilter, label: "Not marked", count: counts.unmarked as number | undefined },
    { key: "off" as AttendanceFilter, label: "Off", count: (counts.absent + counts.leave) as number | undefined },
  ].map((item) => (dayLoading ? { ...item, count: undefined } : item));

  const phoneDateControl = (
    <>
      <DateLabel
        type="button"
        ref={isMobile ? setDateAnchor : undefined}
        data-testid="attendance-date-input"
        aria-label={`Choose date, ${formatDayLabel(day.date)} selected`}
        aria-haspopup="dialog"
        aria-expanded={calendarOpen}
        disabled={saving}
        onClick={() => setCalendarOpen((open) => !open)}
      >
        <DayTitle>{formatDayLabel(day.date)}</DayTitle>
        <DaySub $today={isToday}>{daysAgoLabel(day.date, today)}</DaySub>
      </DateLabel>
      <Popover
        open={isMobile && calendarOpen && !saving}
        onOpenChange={setCalendarOpen}
        anchor={dateAnchor}
        width={288}
        minRoom={320}
      >
        <Calendar
          value={day.date}
          today={today}
          max={today}
          autoFocus
          onSelect={(date) => {
            setCalendarOpen(false);
            goToDate(date);
          }}
        />
      </Popover>
    </>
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
      {own ? "Marked by the office. Ask them if something is wrong." : "Only an admin can mark attendance."}
    </Paragraph2>
  );

  const notLinked = (
    <EmptyState
      title="This login isn’t linked to you yet"
      description="Ask the office to link it. Then your own days show here."
      icon={UsersIcon}
    />
  );

  const dayBody =
    drivers.length === 0 && own ? (
      notLinked
    ) : drivers.length === 0 ? (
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
        readOnly={!day.editable}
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
  ) : !monthData || (isMobile && monthLoading) ? (
    isMobile ? <PhoneMonthListSkeleton /> : <RowsSkeleton />
  ) : own && monthData.drivers.length === 0 ? (
    notLinked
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
      <AttendanceMonthView
        data={visibleMonth}
        isMobile={isMobile}
        canMark={isAdmin(userRole)}
        onOpenDay={goToDate}
        onEditShiftCount={canSetShifts ? setShiftCountDriver : undefined}
      />
    </LoadingOverlay>
  );

  const searchField = !own && (
    <Box4>
      <AttendanceSearchInput
        data-testid="attendance-search-input"
        placeholder={isMobile ? "Search driver or place" : "Search driver or place..."}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        disabled={saving}
        icon={<SearchIcon size={16} />}
        clearable
        clearLabel="Clear search"
      />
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
      loading={exporting}
      icon={<DownloadIcon size={16} />}
    >
      {exporting ? "Preparing…" : "Export for wages"}
    </Button>
  );

  return (
    <Box5>
      <PageHeader title={heading.title} description={heading.description} />

      {isMobile ? (
        <PhoneRoot>
          <PhoneBarSlot>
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
          </PhoneBarSlot>
          {!own && (
            <PhoneSearch
              label="Search drivers"
              active={search !== ""}
              onCancel={() => setSearch("")}
              disabled={saving}
              testId="attendance-search-phone"
            >
              {searchField}
            </PhoneSearch>
          )}

          {view === "day" ? (
            <>
              <PhoneDayCard
                dateControl={phoneDateControl}
                date={day.date}
                today={today}
                onPick={goToDate}
                onPrevious={() => goToDate(addDays(day.date, -1))}
                onNext={() => goToDate(addDays(day.date, 1))}
                nextDisabled={isToday}
                disabled={saving}
                counts={counts}
                loading={dayLoading}
                own={own}
              />
              {!own && (
                <PhoneFilterChips
                  items={phoneChips}
                  value={filter}
                  onChange={setFilter}
                  disabled={saving}
                />
              )}
              {dayLoading ? (
                <PhoneDayListSkeleton />
              ) : (
                <PhoneRoot>
                  {dayError && <Paragraph3>{dayError}</Paragraph3>}
                  {readOnlyNote}
                  {day.editable && counts.unmarked > 0 && (
                    <PhoneBulkCard
                      unmarked={counts.unmarked}
                      disabled={saving}
                      yesterdayDisabled={copyableFromYesterday === 0}
                      onFullDay={fillFullDay}
                      onAbsent={fillAbsent}
                      onYesterday={fillYesterday}
                    />
                  )}
                  {dayBody}
                </PhoneRoot>
              )}
            </>
          ) : (
            <PhoneRoot>
              <PhoneMonthHead
                label={formatMonth(activeMonth)}
                onPrevious={() => openMonth(addMonths(activeMonth, -1))}
                onNext={() => openMonth(addMonths(activeMonth, 1))}
                nextDisabled={activeMonth >= today.slice(0, 7)}
                disabled={saving}
                action={
                  canExport && (
                    <PhoneExport
                      type="button"
                      data-testid="attendance-export-btn"
                      disabled={saving || exporting || monthLoading || !monthData || monthData.drivers.length === 0}
                      onClick={() => exportMonth(activeMonth)}
                    >
                      {exporting ? <Spinner size="sm" /> : <DownloadIcon size={18} />}
                      {exporting ? "Preparing…" : "Export for wages"}
                    </PhoneExport>
                  )
                }
              />
              {exportError && <Text7>{exportError}</Text7>}
              {monthBody}
            </PhoneRoot>
          )}
        </PhoneRoot>
      ) : (
        <>
          {view === "day" && !own && (
            <Box8>
              <AttendanceRollCall
                loading={dayLoading}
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
                divider={false}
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
                {!own && (
                  <Row10>
                    <SegmentedControl
                      idPrefix="attendance-filter"
                      items={chips}
                      value={filter}
                      onValueChange={(key) => setFilter(key as AttendanceFilter)}
                      disabled={saving}
                    />
                    {searchField}
                  </Row10>
                )}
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
          stop the desktop bar from sticking to the bottom of the scrolling page. */}
      {isMobile ? (
        // Phones: a bar docked above the bottom bar, in words, never over a
        // row (the page reserves its height). Discard asks first, since one
        // tap could undo a whole day's marking.
        // "Saved" belongs to the day just marked, so it isn't carried
        // over to the register; unsaved marks are, and can be saved there.
        (dirty.length > 0 || (justSaved && view === "day")) && (
          <ActionBar
            testId="attendance-save-bar"
            summary={`${dirty.length} unsaved ${dirty.length === 1 ? "change" : "changes"}`}
            detail={formatDayLabel(day.date)}
            error={saveError}
            done={dirty.length === 0 ? `Saved for ${formatDayLabel(day.date)}` : undefined}
          >
            <Button
              variant="outline"
              onClick={() => setConfirmDiscard(true)}
              disabled={saving}
            >
              Discard
            </Button>
            <Button data-testid="attendance-save-btn" onClick={save} disabled={saving}>
              {saving ? "Saving…" : saveError ? "Try again" : "Save"}
            </Button>
          </ActionBar>
        )
      ) : dirty.length > 0 ? (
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
      ) : (
        justSaved && (
          <Paragraph5 role="status">
            Attendance saved for {formatDayLabel(day.date)}.
          </Paragraph5>
        )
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
        month={view === "month" ? activeMonth : day.date.slice(0, 7)}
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
