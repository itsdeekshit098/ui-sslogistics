"use client";

import { Skeleton } from "@ui/components/skeleton";
import { SkeletonHeader, SkeletonRow, SkeletonTable, Stack3 } from "./sessionsPage.styled";

const ROWS = 6;

/** The Sessions page's heading and user table, drawn as placeholders while the list loads. */
export function SessionsPageSkeleton() {
  return (
    <Stack3 aria-busy="true" aria-label="Loading sessions">
      <SkeletonHeader>
        <Skeleton block width="16rem" height="1.75rem" />
        <Skeleton block width="26rem" height="1rem" />
      </SkeletonHeader>
      <SkeletonTable>
        <SkeletonRow $head>
          {[6, 4, 4, 5, 6, 5].map((w, i) => (
            <Skeleton key={i} block width={`${w}rem`} height="0.875rem" />
          ))}
        </SkeletonRow>
        {Array.from({ length: ROWS }).map((_, i) => (
          <SkeletonRow key={i}>
            <Skeleton block width="80%" height="1rem" tone="muted" />
            <Skeleton block width="4rem" height="1.25rem" tone="muted" />
            <Skeleton block width="4.5rem" height="1.25rem" tone="muted" />
            <Skeleton block width="3rem" height="1rem" tone="muted" />
            <Skeleton block width="7rem" height="1rem" tone="muted" />
            <Skeleton block width="100%" height="2rem" tone="muted" />
          </SkeletonRow>
        ))}
      </SkeletonTable>
    </Stack3>
  );
}
