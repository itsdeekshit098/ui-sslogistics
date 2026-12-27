"use client";

import type { ReactNode } from "react";
import { Actions, Mark, Message, Note, Root, Title } from "./fullPageNotice.styled";

/** A whole desktop page that says one thing: can't open this, back soon. */
export function FullPageNotice({ title, message, note, children, testId }: { title: string; message: ReactNode; note?: string; children?: ReactNode; testId?: string }) {
  return (
    <Root as="main" data-testid={testId}>
      <Mark src="/favicon.png" alt="Sri Srinivasa" width={56} height={56} priority />
      <Title level={1}>{title}</Title>
      <Message>{message}</Message>
      {note && <Note>{note}</Note>}
      {children && <Actions>{children}</Actions>}
    </Root>
  );
}
