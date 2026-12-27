import styled from "styled-components";
import { Struck } from "@/components/loanDetailPage/loanDetailDesktop.styled";
import { color } from "@ui/tokens/tokens";

/** Money that came in. */
export const Received = styled(Struck)`
  font-weight: 600;
  ${(p) => !p.$off && `color: ${color.successSubtleForeground};`}
`;
