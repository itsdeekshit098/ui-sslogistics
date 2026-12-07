import { VehicleDetailSkeleton } from "@/components/vehicleDetailPage";

/**
 * Shown the moment a vehicle is tapped, while its page is fetched: the same
 * shapes the page draws while its data loads, so nothing jumps.
 */
export default function Loading() {
  return <VehicleDetailSkeleton />;
}
