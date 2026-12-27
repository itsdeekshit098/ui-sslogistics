"use client";

import { useOptionalToast } from "@ui/components/toast";
import React, { useCallback, useEffect, useState } from "react";
import { callApi } from "@/lib/callApi";
import { FieldStack } from "@/components/desktopParts";
import { Alert } from "@ui/components/alert";
import { FormField } from "@ui/components/formField";
import { Skeleton } from "@ui/components/skeleton";
import { Heading, Text } from "@ui/components/text";
import { Quiet, Strong } from "./attendanceDesktop.styled";
import { Button } from "@ui/components/button";
import { MonthPicker } from "@ui/components/monthPicker";
import { Label } from "@ui/components/label";
import { Modal, ModalBody, ModalDescription, ModalHeader, ModalTitle } from "@ui/components/modal";
import { Spinner } from "@ui/components/spinner";
import { FormCard } from "@ui/components/formCard";
import { ListRow } from "@ui/mobile/listRow";
import { ClockIcon } from "@ui/icons";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { formatDate, formatMonth } from "@/lib/format";
import { formatMonthShort } from "./attendancePage.utils";
import { todayInIndia } from "@/lib/dateOnly";
import {
  shiftsFor,
  type DriverShiftCount,
  type ShiftCount,
  type ShiftCountConflicts,
  type SetShiftCountPayload,
} from "./attendancePage.types";
import { PhoneButtons, PhoneOption, PhoneOptionSub, PhoneOptionTitle, Grid, Paragraph2, Paragraph3, Paragraph4, Paragraph5, Row, Row2, Stack, Stack2, Stack3, Stack4, Stack5, StyledList, Text2, Text3, Text4, Text5, Text6, StyledModalContent, FieldStack4, WideOption } from "./shiftCountModal.styled";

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

/** "A only", "A and B", "A, B and C". */
function shiftWords(count: ShiftCount): string {
  const shifts = shiftsFor(count);
  if (shifts.length === 1) return `${shifts[0]} only`;
  return `${shifts.slice(0, -1).join(", ")} and ${shifts[shifts.length - 1]}`;
}

/**
 * How many shifts one driver runs in a day.
 *
 * A change applies from a whole month onward and earlier months keep the
 * count they were marked against, so correcting someone's duties never
 * rewrites a register that has already been paid against.
 */
export function ShiftCountModal({ driver, month, onClose, onSaved }: ShiftCountModalProps) {
  const isMobile = useIsMobile();
  const { toast } = useOptionalToast();
  const [count, setCount] = useState<ShiftCount>(driver?.shift_count ?? 3);
  const [fromMonth, setFromMonth] = useState(month);
  const [history, setHistory] = useState<DriverShiftCount[] | null>(null);
  const [historyFailed, setHistoryFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Set after a save that left marks on shifts the driver no longer runs.
  const [conflicts, setConflicts] = useState<ShiftCountConflicts | null>(null);
  // Bumped after a save so the history list refetches (and is cancelled with
  // the modal like any other fetch).
  const [historyVersion, setHistoryVersion] = useState(0);

  const driverId = driver?.driver_id ?? null;

  useEffect(() => {
    // Resets the form when another driver or month is opened. Remounting by key would
    // avoid this; left as is for now.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCount(driver?.shift_count ?? 3);
    setFromMonth(month);
    setError(null);
  }, [driver?.shift_count, driverId, month]);

  // Only a different driver clears the warning and the history: the page
  // reloads the driver's new count right after a save, which re-runs the
  // reset above.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- see the reset above
    setConflicts(null);
    setHistory(null);
    setHistoryFailed(false);
  }, [driverId]);

  const loadHistory = useCallback(
    (id: number, signal: AbortSignal) =>
      callApi<{ counts: DriverShiftCount[] }>(`/api/driver-attendance/shift-counts/${id}`, { signal }).then(
        (result) => {
          if (signal.aborted) return;
          setHistoryFailed(!result.ok);
          setHistory(result.ok ? result.data.counts : []);
        },
      ),
    [],
  );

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
    const result = await callApi<{ conflicts?: ShiftCountConflicts }>(`/api/driver-attendance/shift-counts/${driverId}`, {
      method: "POST",
      body: payload,
      fallbackError: "Failed to save",
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast({ title: "Shifts per day saved", tone: "success" });
    onSaved();
    setHistoryVersion((v) => v + 1);
    const found = result.data?.conflicts;
    if (found && found.count > 0) {
      // Stay open: closing would bury the list of days to review.
      setConflicts(found);
    } else {
      onClose();
    }
  };

  if (!isMobile) {
    const cut = driver !== null && count < driver.shift_count && !conflicts;
    return (
      <Modal
        open={driver !== null}
        onOpenChange={(open) => !open && !saving && onClose()}
        busy={saving}
        title="Shifts a day"
        description={driver?.name}
        width={520}
        error={error}
        secondaryAction={conflicts ? undefined : { label: "Cancel" }}
        primaryAction={conflicts ? { label: "Done", onClick: onClose } : { label: saving ? "Saving…" : "Save", onClick: () => void save(), loading: saving }}
      >
        <FieldStack>
          <Quiet>A full day, and full pay, means all of their shifts.</Quiet>
          <Grid role="radiogroup" aria-label="Shifts a day">
            {OPTIONS.map((option) => (
              <WideOption key={option} type="button" role="radio" aria-checked={count === option} disabled={saving} $on={count === option} onClick={() => setCount(option)}>
                <Strong>{option === 1 ? "1 shift" : `${option} shifts`}</Strong>
                <Text>{shiftWords(option)}</Text>
              </WideOption>
            ))}
          </Grid>
          <FormField label="Starting from" required htmlFor="shift-count-from" hint="Earlier months keep their old count">
            {(control) => (
              <MonthPicker {...control} value={fromMonth} currentMonth={todayInIndia().slice(0, 7)} disabled={saving} onValueChange={(next) => next && setFromMonth(next)} />
            )}
          </FormField>
          {cut && <Alert tone="warning">Days already marked with a shift they will no longer run are listed after you save, so you can correct them.</Alert>}
          {conflicts && (
            <Alert tone="warning" title={`Saved, but ${conflicts.count} ${conflicts.count === 1 ? "day is" : "days are"} still marked with a shift they no longer run`}>
              {conflicts.dates.map((date) => formatDate(date)).join(", ")}
              {conflicts.count > conflicts.dates.length && ` and ${conflicts.count - conflicts.dates.length} more`}. Open each day and remove the extra shift. Nothing was changed for you.
            </Alert>
          )}
          <FieldStack>
            <Heading level={3}>History</Heading>
            {history === null ? (
              <Skeleton width="16rem" height="1.25rem" />
            ) : historyFailed ? (
              <Alert tone="danger" action={<Button size="sm" variant="outline" onClick={() => setHistoryVersion((v) => v + 1)}>Try again</Button>}>
                The history did not load.
              </Alert>
            ) : history.length === 0 ? (
              <Quiet>Nothing set yet, so they run all three.</Quiet>
            ) : (
              history.map((row) => (
                <Text key={row.id}>
                  From {formatMonth(row.effective_from)} · {row.shift_count === 1 ? "1 shift" : `${row.shift_count} shifts`}, {shiftWords(row.shift_count)}
                </Text>
              ))
            )}
          </FieldStack>
        </FieldStack>
      </Modal>
    );
  }

  return (
    <Modal
      open={driver !== null}
      onOpenChange={(open) => !open && !saving && onClose()}
    >
      <StyledModalContent>
        <ModalHeader>
          {isMobile ? (
            <>
              <ModalTitle>Shifts a day</ModalTitle>
              <ModalDescription>{driver?.name}</ModalDescription>
            </>
          ) : (
            <>
              <ModalTitle>{driver?.name}</ModalTitle>
              <ModalDescription>
                How many shifts this driver runs in a day. A full day — and full pay — is all of
                them.
              </ModalDescription>
            </>
          )}
        </ModalHeader>

        <ModalBody>
          <Stack>
            <FormCard>
            <Stack2>
              {!isMobile && <Label>Shifts per day</Label>}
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
                      {isMobile ? (
                        <PhoneOption>
                          <PhoneOptionTitle>{option === 1 ? "1 shift" : `${option} shifts`}</PhoneOptionTitle>
                          <PhoneOptionSub>{shiftWords(option)}</PhoneOptionSub>
                        </PhoneOption>
                      ) : (
                        <>
                          <Text2>{option}</Text2>
                          <Text3>{shiftsFor(option).join(" · ")}</Text3>
                        </>
                      )}
                    </Stack3>
                  );
                })}
              </Grid>
            </Stack2>

            <FieldStack4
              label={isMobile ? "Starting from" : "From month"}
              htmlFor="shift-count-from"
              hint={
                isMobile
                  ? "Earlier months keep their old count"
                  : "Applies from that month onward. Earlier months keep the shifts they were marked against."
              }
            >
              {(control) => (
                <MonthPicker {...control}
                  value={fromMonth}
                  currentMonth={todayInIndia().slice(0, 7)}
                  disabled={saving}
                  onValueChange={(month) => month && setFromMonth(month)}
                />
              )}
            </FieldStack4>
            </FormCard>

            {error && (
              <Paragraph3 role="alert">
                {error}
              </Paragraph3>
            )}

            {history === null ? (
              <Row>
                <Spinner />
              </Row>
            ) : historyFailed ? (
              <Paragraph2 role="alert">Couldn&apos;t load the history. Close this and open it again.</Paragraph2>
            ) : history.length > 0 && isMobile ? (
              <FormCard title="History">
                {history.map((row) => (
                  <ListRow
                    key={row.id}
                    variant="bare"
                    icon={<ClockIcon size={20} />}
                    title={`From ${formatMonthShort(row.effective_from)}`}
                    lines={[`${row.shift_count === 1 ? "1 shift" : `${row.shift_count} shifts`} · ${shiftsFor(row.shift_count).join(", ")}`]}
                  />
                ))}
              </FormCard>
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

            <PhoneButtons>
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
            </PhoneButtons>
          </Stack>
        </ModalBody>
      </StyledModalContent>
    </Modal>
  );
}

export default ShiftCountModal;
