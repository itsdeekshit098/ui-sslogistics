"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Button } from "@ui/components/button";
import { MonthPicker } from "@ui/components/monthPicker";
import { Label } from "@ui/components/label";
import { Modal, ModalBody, ModalDescription, ModalHeader, ModalTitle } from "@ui/components/modal";
import { Spinner } from "@ui/components/spinner";
import { formatDate, formatMonth } from "@/lib/format";
import { todayInIndia } from "@/lib/dateOnly";
import {
  shiftsFor,
  type DriverShiftCount,
  type ShiftCount,
  type ShiftCountConflicts,
  type SetShiftCountPayload,
} from "./attendancePage.types";
import { Grid, Paragraph2, Paragraph3, Paragraph4, Paragraph5, Row, Row2, Row3, Stack, Stack2, Stack3, Stack4, Stack5, StyledList, Text2, Text3, Text4, Text5, Text6, StyledModalContent } from "./shiftCountModal.styled";

export interface ShiftCountModalProps {
  /** Null closes the modal. */
  driver: { driver_id: number; name: string; shift_count: ShiftCount } | null;
  /** YYYY-MM the attendance screen is on — the change defaults to this month. */
  month: string;
  onClose: () => void;
  /** Called after a successful save, so the day and month reload. */
  onSaved: () => void;
}

const OPTIONS: ShiftCount[] = [1, 2, 3];

/**
 * How many shifts one driver runs in a day.
 *
 * A change applies from a whole month onward and earlier months keep the
 * count they were marked against, so correcting someone's duties never
 * rewrites a register that has already been paid against.
 */
export function ShiftCountModal({ driver, month, onClose, onSaved }: ShiftCountModalProps) {
  const [count, setCount] = useState<ShiftCount>(driver?.shift_count ?? 3);
  const [fromMonth, setFromMonth] = useState(month);
  const [history, setHistory] = useState<DriverShiftCount[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Set after a save that left marks on shifts the driver no longer runs.
  const [conflicts, setConflicts] = useState<ShiftCountConflicts | null>(null);
  // Bumped after a save so the history list refetches (and is cancelled with
  // the modal like any other fetch).
  const [historyVersion, setHistoryVersion] = useState(0);

  const driverId = driver?.driver_id ?? null;

  useEffect(() => {
    setCount(driver?.shift_count ?? 3);
    setFromMonth(month);
    setError(null);
  }, [driver?.shift_count, driverId, month]);

  // Only a different driver clears the warning and the history: the page
  // reloads the driver's new count right after a save, which re-runs the
  // reset above.
  useEffect(() => {
    setConflicts(null);
    setHistory(null);
  }, [driverId]);

  const loadHistory = useCallback(async (id: number, signal: AbortSignal) => {
    try {
      const res = await fetch(`/api/driver-attendance/shift-counts/${id}`, { signal });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) setHistory(json.data.counts as DriverShiftCount[]);
      else setHistory([]);
    } catch {
      if (!signal.aborted) setHistory([]);
    }
  }, []);

  useEffect(() => {
    if (driverId === null) return;
    const controller = new AbortController();
    void loadHistory(driverId, controller.signal);
    return () => controller.abort();
  }, [driverId, historyVersion, loadHistory]);

  const save = async () => {
    if (driverId === null) return;
    if (!fromMonth) {
      setError("Choose the month it starts from");
      return;
    }
    setSaving(true);
    setError(null);
    const payload: SetShiftCountPayload = { shift_count: count, effective_month: fromMonth };
    try {
      const res = await fetch(`/api/driver-attendance/shift-counts/${driverId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setSaving(false);
        setError(json?.error || "Failed to save");
        return;
      }
      onSaved();
      setHistoryVersion((v) => v + 1);
      const found = json.data?.conflicts as ShiftCountConflicts | undefined;
      if (found && found.count > 0) {
        // Stay open: closing would bury the list of days to review.
        setConflicts(found);
      } else {
        onClose();
      }
    } catch {
      setSaving(false);
      setError("Network error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={driver !== null}
      onOpenChange={(open) => !open && !saving && onClose()}
    >
      <StyledModalContent>
        <ModalHeader>
          <ModalTitle>{driver?.name}</ModalTitle>
          <ModalDescription>
            How many shifts this driver runs in a day. A full day — and full pay — is all of
            them.
          </ModalDescription>
        </ModalHeader>

        <ModalBody>
          <Stack>
            <Stack2>
              <Label>Shifts per day</Label>
              <Grid role="radiogroup" aria-label="Shifts per day">
                {OPTIONS.map((option) => {
                  const active = count === option;
                  return (
                    <Stack3
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      disabled={saving}
                      onClick={() => setCount(option)}
                      $active={Boolean(active)}
                    >
                      <Text2>{option}</Text2>
                      <Text3>
                        {shiftsFor(option).join(" · ")}
                      </Text3>
                    </Stack3>
                  );
                })}
              </Grid>
            </Stack2>

            <Stack4>
              <Label htmlFor="shift-count-from">From month</Label>
              <MonthPicker
                id="shift-count-from"
                value={fromMonth}
                currentMonth={todayInIndia().slice(0, 7)}
                disabled={saving}
                onValueChange={(month) => month && setFromMonth(month)}
              />
              <Paragraph2>
                Applies from that month onward. Earlier months keep the shifts they were marked
                against.
              </Paragraph2>
            </Stack4>

            {error && (
              <Paragraph3 role="alert">
                {error}
              </Paragraph3>
            )}

            {history === null ? (
              <Row>
                <Spinner />
              </Row>
            ) : history.length > 0 ? (
              <Stack4>
                <Text4>
                  History
                </Text4>
                <StyledList>
                  {history.map((row) => (
                    <Row2 key={row.id}>
                      <Text5>
                        From {formatMonth(row.effective_from)}
                      </Text5>
                      <Text6>
                        {row.shift_count} ({shiftsFor(row.shift_count).join(" · ")})
                      </Text6>
                    </Row2>
                  ))}
                </StyledList>
              </Stack4>
            ) : (
              <Paragraph2>
                Nothing set yet — this driver runs all three shifts.
              </Paragraph2>
            )}

            {conflicts && (
              <Stack5
                role="status"
              >
                <Paragraph4>
                  Saved, but {conflicts.count} {conflicts.count === 1 ? "day is" : "days are"}{" "}
                  still marked with a shift this driver no longer runs.
                </Paragraph4>
                <Paragraph5>
                  {conflicts.dates.map((date) => formatDate(date)).join(", ")}
                  {conflicts.count > conflicts.dates.length &&
                    ` and ${conflicts.count - conflicts.dates.length} more`}
                  . Open each day and remove the extra shift. Nothing was changed for you.
                </Paragraph5>
              </Stack5>
            )}

            <Row3>
              {conflicts ? (
                <Button size="sm" onClick={onClose}>
                  Done
                </Button>
              ) : (
                <>
                  <Button variant="ghost" size="sm" disabled={saving} onClick={onClose}>
                    Cancel
                  </Button>
                  <Button size="sm" disabled={saving} onClick={save}>
                    {saving ? "Saving…" : "Save"}
                  </Button>
                </>
              )}
            </Row3>
          </Stack>
        </ModalBody>
      </StyledModalContent>
    </Modal>
  );
}

export default ShiftCountModal;
