"use client";

import { css, type RuleSet } from "styled-components";
import React from "react";
import { Skeleton } from "@ui/components/skeleton";
import { SHIFTS, type AttendanceFilter, type Shift } from "./attendancePage.types";
import { Box2, Paragraph2, Row, Row2, Row3, Row4, Row5, Text2, Text3, Text4, Text5, Text6, Text7, Text8, Text9, StyledPressable } from "./attendanceRollCall.styled";

export interface AttendanceRollCallCounts {
  total: number;
  present: number;
  absent: number;
  leave: number;
  holiday: number;
  unmarked: number;
  shift: Record<Shift, number>;
}

export interface AttendanceRollCallProps {
  counts: AttendanceRollCallCounts;
  filter: AttendanceFilter;
  onFilter: (filter: AttendanceFilter) => void;
  /** Phones show the bar and one line of text; desktop adds the breakdown. */
  compact?: boolean;
  /** Locks the bar and shift counts as filters, e.g. while a save is in flight. */
  disabled?: boolean;
  /** The day is being fetched: labels stay, with placeholders for the counts. */
  loading?: boolean;
}

interface Segment {
  key: "present" | "absent" | "leave" | "holiday" | "unmarked";
  label: string;
  tone: RuleSet<object>;
  filter: AttendanceFilter;
}

const SEGMENTS: Segment[] = [
  { key: "present", label: "Present", tone: css`background-color: var(--success-subtle-foreground);`, filter: "present" },
  { key: "absent", label: "Absent", tone: css`background-color: var(--destructive);`, filter: "off" },
  { key: "leave", label: "Leave", tone: css`background-color: var(--warning);`, filter: "off" },
  // A lighter tone than Leave: a holiday is paid, not a gap in the roster —
  // it shouldn't read with the same weight as a day actually missed.
  { key: "holiday", label: "Holiday", tone: css`
      background-color: var(--warning);
      @supports (color: color-mix(in lab, red, red)) {
        background-color: color-mix(in oklab, var(--warning) 50%, transparent);
      }
    `, filter: "holiday" },
  {
    key: "unmarked",
    label: "Not marked",
    // Hatched rather than flat grey: an empty stretch of the bar is the work
    // still to do, so it should look unfinished.
    tone: css`
      background-color: var(--muted);
      background-image: repeating-linear-gradient(135deg, transparent 0 4px, var(--border) 4px 5px);
    `,
    filter: "unmarked",
  },
];

/**
 * The day at a glance: one bar split into present, absent, leave and not yet
 * marked. The hatched segment shrinks as the roster gets marked, so progress
 * reads without counting. Each segment doubles as the matching filter.
 */
export function AttendanceRollCall({
  counts,
  filter,
  onFilter,
  compact,
  disabled = false,
  loading = false,
}: AttendanceRollCallProps) {
  const { total } = counts;
  const marked = total - counts.unmarked;
  const done = total > 0 && counts.unmarked === 0;
  const count = (value: number) => (loading ? <Skeleton width="1.5rem" height="0.875rem" /> : value);

  return (
    <Box2 $notCompact={Boolean(!compact)} data-testid="attendance-roll-call" aria-busy={loading}>
      <Row $compact={Boolean(compact)}>
        {!compact && (
          <Paragraph2>
            {loading ? (
              <Skeleton width="11rem" height="1.5rem" />
            ) : (
              <>
                <Text2>{marked}</Text2>
                <Text3> of {total} drivers marked</Text3>
                {done && <Text4>All done</Text4>}
              </>
            )}
          </Paragraph2>
        )}
        {/* On a phone the bar is a 6px picture, too thin to tap; the chips
            below it are the filters there. */}
        <Row2
          role={compact ? "img" : "group"}
          aria-label={
            compact
              ? SEGMENTS.filter((s) => counts[s.key] > 0)
                  .map((s) => `${s.label} ${counts[s.key]}`)
                  .join(", ")
              : "Roll call"
          }
          $compact={Boolean(compact)}
        >
          {loading && <Skeleton width="100%" height="100%" />}
          {!loading && SEGMENTS.map((segment) => {
            const value = counts[segment.key];
            if (value === 0) return null;
            if (compact) {
              return (
                <StyledPressable
                  key={segment.key}
                  as="span"
                  aria-hidden="true"
                  $flexGrow={value}
                  $tone={segment.tone}
                  $segmentFilter={Boolean(filter !== "all" && filter !== segment.filter)}
                />
              );
            }
            return (
              <StyledPressable
                key={segment.key}
                type="button"
                title={`${segment.label}: ${value}`}
                aria-label={`${segment.label}: ${value}`}
                aria-pressed={filter === segment.filter}
                disabled={disabled}
                onClick={() => onFilter(filter === segment.filter ? "all" : segment.filter)}
                // Width eases so marking a driver visibly moves the bar.
                $flexGrow={value}
                $tone={segment.tone}
                $segmentFilter={Boolean(filter !== "all" && filter !== segment.filter)}
              />
            );
          })}
        </Row2>
        {compact && (
          <Text5>
            {loading ? <Skeleton width="5rem" height="0.75rem" /> : <>{marked} of {total} marked</>}
          </Text5>
        )}
      </Row>

      {!compact && (
        <Row3>
          {SEGMENTS.map((segment) => (
            <Row4 key={segment.key}>
              <Text9 $tone={segment.tone} aria-hidden="true" />
              <Text6>{segment.label}</Text6>
              <Text7>{count(counts[segment.key])}</Text7>
            </Row4>
          ))}
          <Text8 aria-hidden="true" />
          {SHIFTS.map((shift) => (
            <Row5
              key={shift}
              type="button"
              aria-pressed={filter === shift}
              disabled={disabled}
              onClick={() => onFilter(filter === shift ? "all" : shift)}
              $filterShift={Boolean(filter === shift)}
            >
              <Text6>Shift {shift}</Text6>
              <Text7>{count(counts.shift[shift])}</Text7>
            </Row5>
          ))}
        </Row3>
      )}
    </Box2>
  );
}
