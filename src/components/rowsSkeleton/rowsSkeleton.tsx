import { Skeleton } from "@ui/components/skeleton";
import { Stack } from "./rowsSkeleton.styled";

/** Placeholder rows for a list or panel that is still being fetched. */
export function RowsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <Stack data-testid="rows-skeleton" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton block width="100%" height="3.25rem" borderRadius="var(--radius)" key={i} />
      ))}
    </Stack>
  );
}
