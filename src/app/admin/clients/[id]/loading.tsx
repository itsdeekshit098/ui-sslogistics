import { ClientDetailSkeleton } from "@/components/clientDetailPage";

/**
 * Shown the moment a client is tapped, while its page is fetched: the same
 * shapes the page draws while its data loads, so nothing jumps.
 */
export default function Loading() {
  return <ClientDetailSkeleton />;
}
