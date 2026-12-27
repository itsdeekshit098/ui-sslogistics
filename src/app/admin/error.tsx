"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { Box } from "@ui/components/box";
import { ErrorState } from "@ui/patterns/errorState";
import { DesktopOnly, PhoneOnly } from "@/components/fullPageNotice";
import { Row, Stack, StyledButton, StyledHeading, StyledParagraph } from "./error.styled";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Same reasoning as src/app/error.tsx: this boundary only covers the
    // /admin segment, so it needs its own capture call too.
    Sentry.captureException(error);
  }, [error]);

  return (
    <>
    <DesktopOnly>
      <ErrorState title="This page did not load" description="Your data is safe. Try again, or open another page from the menu." onRetry={reset} />
    </DesktopOnly>
    <PhoneOnly>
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
          An error occurred while loading this page. Please try again.
        </StyledParagraph>
      </Box>
      <StyledButton
        onClick={reset}
      >
        Try Again
      </StyledButton>
    </Stack>
    </PhoneOnly>
    </>
  );
}
