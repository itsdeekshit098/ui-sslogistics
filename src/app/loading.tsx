
import { Spinner } from "@ui/components/spinner";
import { Row, Stack, StyledText } from "./loading.styled";
export default function RootLoading() {
  return (
    <Row
    >
      <Stack
      >
        <Spinner size="lg" />
        <StyledText
        >
          Loading...
        </StyledText>
      </Stack>
    </Row>
  );
}
