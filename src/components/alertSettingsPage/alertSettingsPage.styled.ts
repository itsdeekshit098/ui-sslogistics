"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { ListRow } from "@ui/mobile/listRow";
import { onPhone, phoneText } from "@ui/styles/mixins";
import { phone, phoneType } from "@ui/tokens/tokens";

export const Page = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: ${phone.gapLg};
  max-width: 40rem;
`;

/** No icon at the start, so the line between two rows starts at the words. */
export const Choice = styled(ListRow)`
  & + &::before {
    left: ${phone.gapLg};
  }
`;

export const AlwaysOn = styled(Text)`
  flex: none;
  font-weight: 600;
  color: var(--muted-foreground);
  ${onPhone(phoneText(phoneType.secondary))}
`;
