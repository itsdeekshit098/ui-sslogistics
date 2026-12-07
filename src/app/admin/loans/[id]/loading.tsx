import { LoanDetailSkeleton } from "@/components/loanDetailPage";

/**
 * Shown the moment a loan is tapped, while its page is fetched: the same
 * shapes the page draws while its data loads, so nothing jumps.
 */
export default function Loading() {
  return <LoanDetailSkeleton />;
}
