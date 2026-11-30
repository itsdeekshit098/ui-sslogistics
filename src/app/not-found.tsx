
import { Box } from "@ui/components/box";
import { Stack, StyledBox, StyledHeading, StyledLink, StyledParagraph } from "./not-found.styled";

export default function NotFound() {
  return (
    <Stack
    >
      <StyledBox
      >
        404
      </StyledBox>
      <Box>
        <StyledHeading level={1}
        >
          Page not found
        </StyledHeading>
        <StyledParagraph
        >
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </StyledParagraph>
      </Box>
      <StyledLink
        href="/"
      >
        Go to Home
      </StyledLink>
    </Stack>
  );
}
