"use client";

import { usePageError } from "@/hooks/usePageError";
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
  const retry = usePageError(error, reset);

  return (
    <>
    <DesktopOnly>
      <ErrorState title="This page did not load" description="Your data is safe. Try again, or open another page from the menu." onRetry={retry} />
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
        onClick={retry}
      >
        Try Again
      </StyledButton>
    </Stack>
    </PhoneOnly>
    </>
  );
}
