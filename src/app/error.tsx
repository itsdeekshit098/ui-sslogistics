"use client";

import { usePageError } from "@/hooks/usePageError";
import { Box } from "@ui/components/box";
import { Row, Stack, StyledButton, StyledHeading, StyledParagraph } from "./error.styled";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const retry = usePageError(error, reset);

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
        onClick={retry}
      >
        Try Again
      </StyledButton>
    </Stack>
  );
}
