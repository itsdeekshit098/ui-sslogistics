"use client";

import { usePageError } from "@/hooks/usePageError";
import { Box } from "@ui/components/box";
import { Stack, StyledButtonBase, StyledHeading, StyledParagraph } from "./global-error.styled";

/**
 * Catches errors thrown in the root layout (src/app/layout.tsx) itself —
 * the one place src/app/error.tsx and src/app/admin/error.tsx can't
 * reach, since a segment-level error.tsx assumes the layout above it
 * rendered successfully. Must render its own <html>/<body> because it
 * replaces the root layout entirely when it fires.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const retry = usePageError(error, reset);

  return (
    <html lang="en">
      <body>
        <Stack
        >
          <Box>
            <StyledHeading level={2}>
              Something went wrong
            </StyledHeading>
            <StyledParagraph>
              An unexpected error occurred. Please try again or contact support if
              the issue persists.
            </StyledParagraph>
          </Box>
          <StyledButtonBase
            onClick={retry}
          >
            Try Again
          </StyledButtonBase>
        </Stack>
      </body>
    </html>
  );
}
