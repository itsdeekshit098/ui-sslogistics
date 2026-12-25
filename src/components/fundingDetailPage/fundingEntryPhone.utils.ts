import type { FundingDirection, FundingEntryType } from "@/components/loansPage/loansPage.types";
import { formatCurrency } from "@/lib/format";

/** Where the funding stands, all of it the server's figures. */
export interface FundingPosition {
  /** Interest not yet paid; zero or less when it is paid up or ahead. */
  interestDue: number;
  principalLeft: number;
  /** "1.5% a month" or "₹5,000 a month"; null when no rate is recorded. */
  rate: string | null;
  /** A flat amount a month, which a part repayment does not change. */
  fixed: boolean;
}

export interface EntryFormWords {
  title: string;
  amountLabel: string;
  /** One line under the amount. */
  help: string;
  save: string;
  saved: string;
}

/**
 * The words of the phone form for one kind of entry, from our side of the
 * money: borrowed or lent. Interest follows `computeFunding`: money repaid
 * stops earning on the day it moves, and a fixed monthly amount stays until
 * the principal is all repaid.
 */
export function entryFormWords(type: FundingEntryType, direction: FundingDirection, position: FundingPosition): EntryFormWords {
  const lent = direction === "LENT";
  const left = formatCurrency(position.principalLeft);

  if (type === "INTEREST_PAID") {
    return {
      title: lent ? "Receive interest" : "Pay interest",
      amountLabel: lent ? "Amount received" : "Amount paid",
      help:
        position.interestDue > 0.004
          ? `${formatCurrency(position.interestDue)} is ${lent ? "to collect" : "due"} up to today`
          : `Nothing is ${lent ? "to collect" : "due"} now. This counts as paid ahead.`,
      save: "Save interest",
      saved: "Interest saved",
    };
  }
  if (type === "PRINCIPAL_REPAID") {
    return {
      title: lent ? "Recover principal" : "Repay principal",
      amountLabel: lent ? "Amount received" : "Amount repaid",
      help: `${left} is left. ${position.fixed ? "The monthly interest stays the same until all of it is repaid." : "Interest drops from the day it is repaid."}`,
      save: "Save repayment",
      saved: "Repayment saved",
    };
  }
  if (type === "PRINCIPAL_TAKEN") {
    return {
      title: lent ? "Lend more" : "Borrow more",
      amountLabel: lent ? "Amount lent" : "Amount borrowed",
      help: position.fixed
        ? `Added to the ${left} left. The interest stays ${position.rate ?? "the same"}.`
        : `Added to the ${left} left${position.rate ? `, at ${position.rate}` : ""}`,
      save: lent ? "Save lending" : "Save borrowing",
      saved: lent ? "Lending saved" : "Borrowing saved",
    };
  }
  return { title: "Adjustment", amountLabel: "Amount", help: `Taken off the ${left} left`, save: "Save", saved: "Adjustment saved" };
}
