"use client";

import { Skeleton } from "@ui/components/skeleton";
import { CardContent, CardFooter, CardHeader } from "@ui/components/card";
import { SkeletonCard, SkeletonLines } from "./settingsCardSkeleton.styled";

/** The shape of one Settings card (title, description, status line, a field, a button) while it loads. */
export function SettingsCardSkeleton({ label }: { label: string }) {
  return (
    <SkeletonCard aria-busy="true" aria-label={label}>
      <CardHeader>
        <SkeletonLines>
          <Skeleton block width="12rem" height="1.25rem" />
          <Skeleton block width="90%" height="0.875rem" />
          <Skeleton block width="70%" height="0.875rem" />
        </SkeletonLines>
      </CardHeader>
      <CardContent>
        <SkeletonLines>
          <Skeleton block width="100%" height="2.75rem" />
          <Skeleton block width="10rem" height="0.875rem" />
          <Skeleton block width="100%" height="2.5rem" />
        </SkeletonLines>
      </CardContent>
      <CardFooter>
        <Skeleton block width="13rem" height="2.25rem" />
      </CardFooter>
    </SkeletonCard>
  );
}
