import { FundingDetailSkeleton } from "@/components/fundingDetailPage";

/**
 * Shown the moment a funding is tapped, while its page is fetched: the same
 * shapes the page draws while its data loads, so nothing jumps.
 */
export default function Loading() {
  return <FundingDetailSkeleton />;
}
