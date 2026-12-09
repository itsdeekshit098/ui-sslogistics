import styled from "styled-components";
import { Text } from "@ui/components/text";

/** A reversed payment's amount, struck through. */
export const Struck = styled(Text)`
  color: var(--muted-foreground);
  text-decoration: line-through;
`;
