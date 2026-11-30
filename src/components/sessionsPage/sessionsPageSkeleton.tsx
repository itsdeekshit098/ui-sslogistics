"use client";

import { Skeleton } from "@ui/components/skeleton";
import {
  Row3,
  Row4,
  Stack5,
  Stack6,
  StyledPlainTableCell,
  StyledPlainTableRow2,
  Text9,
} from "./sessionsPage.styled";

const ROWS = 6;
/** One placeholder per column: User, Role, Status, Sessions, Last sign in, Actions. */
const CELL_WIDTHS = ["10rem", "4rem", "4.5rem", "5rem", "7rem", "100%"];
const CARD_FIELDS = ["Role", "Sessions", "Last sign in"];

/** Desktop table rows while the users load; the column headings stay real. */
export function SessionRowsSkeleton() {
  return Array.from({ length: ROWS }, (_, row) => (
    <StyledPlainTableRow2 key={row} data-testid="sessions-row-skeleton">
      {CELL_WIDTHS.map((width, i) => (
        <StyledPlainTableCell key={i}>
          <Skeleton block width={width} height={i === 5 ? "2rem" : "1rem"} tone="muted" />
        </StyledPlainTableCell>
      ))}
    </StyledPlainTableRow2>
  ));
}

/** Phone cards while the users load; the field labels stay real. */
export function SessionCardsSkeleton() {
  return Array.from({ length: 3 }, (_, card) => (
    <Stack5 key={card}>
      <Row3>
        <Stack6>
          <Skeleton block width="10rem" height="1rem" />
        </Stack6>
        <Skeleton width="4rem" height="1rem" />
      </Row3>
      {CARD_FIELDS.map((label) => (
        <Row4 key={label}>
          <Text9>{label}</Text9>
          <Skeleton width="5rem" height="1rem" />
        </Row4>
      ))}
    </Stack5>
  ));
}
