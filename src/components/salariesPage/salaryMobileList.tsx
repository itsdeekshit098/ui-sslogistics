"use client";

import { Skeleton } from "@ui/components/skeleton";
import React from "react";
import { HandCoinsIcon } from "@ui/icons";
import { formatCurrency } from "@/lib/format";
import type { SalaryRow, SalarySheet } from "./salariesPage.types";
import { Box2, Box3, Box4, Box5, Box6, Grid, Paragraph2, Paragraph3, Paragraph4, Row, Row2, Row3, Row4, Row5, StyledChevronRightIcon, StyledDescriptionDetails, StyledDescriptionTerm, StyledList, StyledMoney, StyledMoney2, Text2, Text3, Text4, Text5, Text6 } from "./salaryMobileList.styled";

/**
 * The month's totals as one card on a phone: the figure that matters on top,
 * and the three things it is made of underneath. Four separate stat cards
 * took a whole screen before the first driver appeared.
 */
/** Without a sheet, or while one is being fetched, the figures are placeholders. */
export function SalaryMobileSummary({ sheet, loading }: { sheet?: SalarySheet; loading?: boolean }) {
  const totals = loading ? undefined : sheet?.totals;
  const parts = [
    { label: "Salaries", value: totals?.monthly_salary, minus: false },
    { label: "Absence cuts", value: totals?.attendance_cut, minus: true },
    { label: "Advances & other", value: totals && totals.advances + totals.deductions, minus: true },
  ];

  return (
    <Box2 data-testid="salaries-summary" aria-busy={!totals}>
      <Box3>
        <Paragraph2>
          Net payable
          {totals && sheet?.is_provisional && (
            <Text2> · so far this month</Text2>
          )}
        </Paragraph2>
        {totals ? (
          <StyledMoney value={totals.net_pay} tone={totals.net_pay < 0 ? "negative" : "neutral"} />
        ) : (
          <Skeleton block width="9rem" height="2.1875rem" />
        )}
      </Box3>
      <Grid>
        {parts.map((part) => (
          <Box4 key={part.label}>
            <StyledDescriptionTerm>{part.label}</StyledDescriptionTerm>
            <StyledDescriptionDetails>
              {part.value === undefined ? (
                <Skeleton width="3.5rem" height="1rem" />
              ) : (
                <>
                  {part.minus && part.value > 0 ? "− " : ""}
                  {formatCurrency(part.value)}
                </>
              )}
            </StyledDescriptionDetails>
          </Box4>
        ))}
      </Grid>
    </Box2>
  );
}

/** What was taken off this driver's pay, as one short line. */
function cutsLine(row: SalaryRow): string[] {
  const parts: string[] = [];
  if (row.pay_type === "PER_TRIP") {
    if (row.trip_count != null && row.rate_per_trip != null) {
      parts.push(`${row.trip_count} trips × ${formatCurrency(row.rate_per_trip)}`);
    }
  } else if (row.unpaid_days > 0) {
    parts.push(
      `${row.unpaid_days} unpaid ${row.unpaid_days === 1 ? "day" : "days"} − ${formatCurrency(row.attendance_cut)}`,
    );
  }
  if (row.advances > 0) parts.push(`Advance ${formatCurrency(row.advances)}`);
  if (row.deductions > 0) parts.push(`Deduction ${formatCurrency(row.deductions)}`);
  return parts;
}

/**
 * The sheet as a list on a phone: one slim row per driver, net pay on the
 * right, and a second line only for drivers who had something taken off.
 * With 30–40 drivers, a labelled card per driver was mostly dashes.
 */
export function SalaryMobileList({
  rows,
  onOpen,
  onAddAdvance,
}: {
  rows: SalaryRow[];
  onOpen: (driverId: number) => void;
  onAddAdvance: (row: SalaryRow) => void;
}) {
  return (
    <StyledList>
      {rows.map((row) => {
        const isPerTrip = row.pay_type === "PER_TRIP";
        // "Configured" means "has something to compute pay from" — a salary
        // for MONTHLY, a rate for PER_TRIP. Whether the figure has actually
        // resolved to a number (net_pay != null) is a separate question: a
        // PER_TRIP driver can have a rate set but no trip count entered yet.
        const isConfigured = isPerTrip ? row.rate_per_trip != null : row.monthly_salary != null;
        const cuts = isConfigured ? cutsLine(row) : [];
        const unmarked =
          !isPerTrip && isConfigured && row.unmarked_days > 0
            ? `${row.unmarked_days} not marked`
            : null;
        const noTripCount = isPerTrip && row.rate_per_trip != null && row.trip_count == null;
        const under = [
          row.place,
          !row.is_active && "Inactive",
          unmarked,
          noTripCount && "No trips entered",
        ]
          .filter(Boolean)
          .join(" · ");

        return (
          <Row key={row.driver_id}>
            <Row2
              type="button"
              data-testid={`salary-row-${row.driver_id}`}
              onClick={() => onOpen(row.driver_id)}
            >
              <Box5>
                <Paragraph3>{row.name}</Paragraph3>
                {under && <Paragraph4>{under}</Paragraph4>}
                {/* Wraps rather than truncating: a cut-off amount is worse than a second line. */}
                {cuts.length > 0 && (
                  <Row3>
                    {cuts.map((part) => (
                      <Text3 key={part}>
                        {part}
                      </Text3>
                    ))}
                  </Row3>
                )}
              </Box5>
            </Row2>
            <Row4
              type="button"
              aria-label={
                row.is_settled
                  ? `This month is settled — undo it first to add an advance for ${row.name}`
                  : `Add advance for ${row.name}`
              }
              data-testid={`salary-add-advance-${row.driver_id}`}
              disabled={row.is_settled}
              onClick={(e) => {
                e.stopPropagation();
                onAddAdvance(row);
              }}
            >
              <HandCoinsIcon size={18} />
            </Row4>
            <Row5
              type="button"
              data-testid={`salary-row-net-${row.driver_id}`}
              onClick={() => onOpen(row.driver_id)}
            >
              {row.net_pay != null ? (
                <Box6>
                  <StyledMoney2
                    value={row.net_pay}
                    tone={row.net_pay < 0 ? "negative" : "neutral"}
                  />
                  {row.is_settled ? (
                    <Text4>Paid</Text4>
                  ) : (
                    !isPerTrip &&
                    row.net_pay !== row.monthly_salary && (
                      <Text5>
                        of {formatCurrency(row.monthly_salary)}
                      </Text5>
                    )
                  )}
                </Box6>
              ) : (
                <Text6>
                  {isConfigured ? "Enter trips" : isPerTrip ? "Set rate" : "Set salary"}
                </Text6>
              )}
              <StyledChevronRightIcon size={16} />
            </Row5>
          </Row>
        );
      })}
    </StyledList>
  );
}
