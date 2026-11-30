"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { Box } from "@ui/components/box";
import { Row, Stack, StyledButton, StyledHeading, StyledParagraph } from "./error.styled";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Next.js renders this boundary for errors thrown during render in
    // this route segment. It doesn't go through handleApiError (that's
    // API-route only), so it needs its own explicit capture here.
    Sentry.captureException(error);
  }, [error]);

  return (
    <Stack
    >
      <Row
      >
        ⚠
      </Row>
      <Box>
        <StyledHeading level={2}
        >
          Something went wrong
        </StyledHeading>
        <StyledParagraph
        >
          An unexpected error occurred. Please try again or contact support if
          the issue persists.
        </StyledParagraph>
      </Box>
      <StyledButton
        onClick={reset}
      >
        Try Again
      </StyledButton>
    </Stack>
  );
}
