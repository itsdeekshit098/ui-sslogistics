"use client";

import {
  AdminPage,
  AdminStatGrid,
  LoginCard,
  LoginField,
  LoginForm,
  LoginHeading,
  LoginPage,
  PhoneCard,
  PhoneLines,
  PhonePage,
  PhoneRow,
  PhoneSearchRow,
} from "./pageSkeleton.styles";
import { Skeleton } from "../../components/skeleton";
import { radius } from "../../tokens/tokens";
import type { PageSkeletonProps } from "./pageSkeleton.types";

// The placeholders use the theme's --skeleton fill (a translucent white in dark
// mode), not --muted: they render on top of muted and card surfaces that are
// nearly the same tone as --muted in dark mode, so a --muted fill would be
// invisible there.

const PHONE_ROWS = 6;

/** A phone list page loading: search, filters, one card of rows. */
function PhoneSkeleton({ phoneOnly = false }: { phoneOnly?: boolean }) {
  return (
    <PhonePage $phoneOnly={phoneOnly} data-testid="phone-page-skeleton">
      <PhoneSearchRow>
        <Skeleton block width="100%" height="2.875rem" borderRadius={radius.base} />
        <Skeleton block width="2.875rem" height="2.875rem" borderRadius={radius.base} />
      </PhoneSearchRow>
      <Skeleton block width="100%" height="2.25rem" borderRadius={radius.base} />
      <PhoneCard>
        {Array.from({ length: PHONE_ROWS }).map((_, i) => (
          <PhoneRow key={i}>
            <Skeleton tone="muted" block width="2.5rem" height="2.5rem" borderRadius={radius.base} />
            <PhoneLines>
              <Skeleton tone="muted" block width={i % 2 ? "55%" : "70%"} height="0.875rem" borderRadius="0.25rem" />
              <Skeleton tone="muted" block width={i % 2 ? "40%" : "50%"} height="0.75rem" borderRadius="0.25rem" />
            </PhoneLines>
            <Skeleton tone="muted" block width="3.5rem" height="0.875rem" borderRadius="0.25rem" />
          </PhoneRow>
        ))}
      </PhoneCard>
    </PhonePage>
  );
}

function AdminSkeleton() {
  return (
    <>
    <PhoneSkeleton phoneOnly />
    <AdminPage>
      <Skeleton block width="12rem" height="2.25rem" borderRadius={radius.base} />
      <AdminStatGrid>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton block width="auto" height="7rem" borderRadius={radius.base} key={i} />
        ))}
      </AdminStatGrid>
      <Skeleton block width="100%" height="16rem" borderRadius={radius.base} />
    </AdminPage>
    </>
  );
}

function LoginSkeleton() {
  return (
    <LoginPage>
      <LoginCard>
        <LoginHeading>
          {/* Logo placeholder */}
          <Skeleton block width="10rem" height="2.25rem" borderRadius={radius.base} center />
          <Skeleton block width="7rem" height="1rem" borderRadius={radius.base} center />
        </LoginHeading>
        {/* Form placeholder */}
        <LoginForm>
          <LoginField>
            <Skeleton block width="6rem" height="1rem" borderRadius="0.25rem" />
            <Skeleton block width="100%" height="2.5rem" borderRadius={radius.base} />
          </LoginField>
          <LoginField>
            <Skeleton block width="5rem" height="1rem" borderRadius="0.25rem" />
            <Skeleton block width="100%" height="2.5rem" borderRadius={radius.base} />
          </LoginField>
          <Skeleton block width="100%" height="2.75rem" borderRadius={radius.base} />
        </LoginForm>
      </LoginCard>
    </LoginPage>
  );
}

const skeletonMap = {
  admin: AdminSkeleton,
  login: LoginSkeleton,
  phone: PhoneSkeleton,
} as const;

export function PageSkeleton({ variant }: PageSkeletonProps) {
  const Variant = skeletonMap[variant];
  return <Variant />;
}
