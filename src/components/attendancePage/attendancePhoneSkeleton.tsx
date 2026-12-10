"use client";

import { Skeleton } from "@ui/components/skeleton";
import {
  Controls,
  DayCard,
  DayHead,
  DriverHead,
  DriverMonth,
  DriverMonthHead,
  DriverRow,
  List,
  MonthList,
  Progress,
  ProgressHead,
  SkeletonLines,
  SkeletonStep,
  SkeletonWeekDay,
  Week,
} from "./attendancePhone.styled";

/* Attendance on a phone while it loads: the screen's own cards with
   placeholders where the words and counts go, never desktop bars. */

/** The day card: the date, the week strip and the progress bar. */
export function PhoneDayCardSkeleton() {
  return (
    <DayCard data-testid="attendance-day-card" aria-busy="true">
      <DayHead>
        <SkeletonLines>
          <Skeleton width="9rem" height="1.25rem" />
          <Skeleton width="5rem" height="0.75rem" />
        </SkeletonLines>
        {[0, 1].map((i) => (
          <SkeletonStep key={i}>
            <Skeleton width="1rem" height="1rem" borderRadius="var(--m-radius-pill)" />
          </SkeletonStep>
        ))}
      </DayHead>
      <Week aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <SkeletonWeekDay key={i}>
            <Skeleton width="1.5rem" height="0.625rem" />
            <Skeleton width="1.25rem" height="1rem" />
          </SkeletonWeekDay>
        ))}
      </Week>
      <Progress>
        <ProgressHead>
          <Skeleton width="6rem" height="1rem" />
        </ProgressHead>
        <Skeleton block width="100%" height="0.5rem" borderRadius="var(--m-radius-pill)" />
      </Progress>
    </DayCard>
  );
}

/** The full-width filter switch under the day card. */
export function PhoneFiltersSkeleton() {
  return <Skeleton block width="100%" height="2.25rem" borderRadius="var(--m-radius-control)" />;
}

/** The card of driver rows: avatar, name, badge, then the shift buttons and Off. */
export function PhoneDayListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <List data-testid="rows-skeleton" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <DriverRow key={i}>
          <DriverHead>
            <Skeleton width="2.5rem" height="2.5rem" borderRadius="var(--m-radius-pill)" />
            <SkeletonLines>
              <Skeleton width={i % 2 ? "7rem" : "9rem"} height="1rem" />
            </SkeletonLines>
            <Skeleton width="4.5rem" height="1.5rem" borderRadius="var(--m-radius-pill)" />
          </DriverHead>
          <Controls>
            <Skeleton block width="100%" height="var(--m-tap)" borderRadius="var(--m-radius-control)" />
            <Skeleton width="4.5rem" height="var(--m-tap)" borderRadius="var(--m-radius-control)" />
          </Controls>
        </DriverRow>
      ))}
    </List>
  );
}

/** The month's driver cards: name, summary line and the day strip. */
export function PhoneMonthListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <MonthList data-testid="rows-skeleton" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <DriverMonth key={i}>
          <DriverMonthHead>
            <SkeletonLines>
              <Skeleton width={i % 2 ? "7rem" : "9rem"} height="1rem" />
              <Skeleton width="12rem" height="0.75rem" />
            </SkeletonLines>
            <Skeleton width="var(--m-tap)" height="var(--m-tap)" borderRadius="var(--m-radius-pill)" />
          </DriverMonthHead>
          <Skeleton block width="100%" height="1.5rem" borderRadius="0.1875rem" />
        </DriverMonth>
      ))}
    </MonthList>
  );
}
