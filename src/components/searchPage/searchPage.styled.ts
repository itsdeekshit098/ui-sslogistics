"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Form } from "@ui/components/form";
import { Paragraph } from "@ui/components/text";
import { phoneText } from "@ui/styles/mixins";
import { phone, phoneType } from "@ui/tokens/tokens";

export const Page = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: ${phone.gapLg};
`;

/** The field and Cancel on one line. */
export const SearchRow = styled(Form)`
  display: flex;
  align-items: center;
  gap: ${phone.gap};
  & > :first-child {
    flex: 1;
    min-width: 0;
  }
`;

/** The list chips, scrolling sideways on a narrow phone. */
export const Scopes = styled(Box)`
  display: flex;
  gap: ${phone.gapSm};
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
  & > * {
    flex-shrink: 0;
  }
`;

export const Note = styled(Paragraph)`
  ${phoneText(phoneType.secondary)}
  color: var(--muted-foreground);
`;
