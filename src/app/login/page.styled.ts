"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import Link from "next/link";
import { ArrowLeftIcon } from "@ui/icons";
import { Paragraph } from "@ui/components/text";
import { Form } from "@ui/components/form";
import { Button } from "@ui/components/button";
import { Spinner } from "@ui/components/spinner";
import Image from "next/image";
import { onDesktop, onPhone, tapArea } from "@ui/styles/mixins";

export const Row = styled(Box)`
  position: relative;
  display: flex;
  /* dvh: in the iPhone home-screen app 100vh counts the clock area too, and
     would push the form down and cut off the page's foot. */
  min-height: 100dvh;
  align-items: center;
  justify-content: center;
  background-color: var(--card);
  padding: 1rem;
  @media (width >= 40rem) {
    background-color: var(--muted);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--muted) 50%, transparent);
    }
  }
`;

export const AppLoginLink1 = styled(Link)`
  ${tapArea}
  position: absolute;
  top: 1.5rem;
  left: 1.5rem;
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--muted-foreground);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      color: var(--foreground);
    }
  }
  @media (width >= 48rem) {
    top: 2rem;
  }
  @media (width >= 48rem) {
    left: 2rem;
  }
`;

export const StyledArrowLeftIcon = styled(ArrowLeftIcon)`
  margin-right: 0.5rem;
`;

export const Box2 = styled(Box)`
  width: 100%;
  max-width: 28rem;
  border-radius: var(--modal-radius);
  border-color: var(--border);
  background-color: var(--card);
  padding-inline: 0.5rem;
  padding-block: 2rem;
  @media (width >= 40rem) {
    border-style: var(--tw-border-style);
    border-width: 1px;
  }
  @media (width >= 40rem) {
    padding: 2rem;
  }
  @media (width >= 40rem) {
    --tw-shadow: var(--card-shadow);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
`;

export const Box3 = styled(Box)`
  margin-bottom: 2rem;
  text-align: center;
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Box4 = styled(Box)`
  margin-bottom: 1.5rem;
  border-radius: var(--input-radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--destructive) 20%, transparent);
  }
  background-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--destructive) 10%, transparent);
  }
  padding: 1rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const StyledForm = styled(Form)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const StyledButton2 = styled(Button)`
  height: auto;
  width: 100%;
  padding-block: 0.625rem;
  ${onPhone(css`
    min-height: var(--m-tap);
  `)}
`;

export const StyledSpinner = styled(Spinner)`
  margin-right: 0.5rem;
`;

export const StyledImage = styled(Image)`
  margin: 0 auto 1rem;
  object-fit: contain;
`;

/** Phones only: a password is reset by an admin, there is no link to send. */
export const ForgotNote = styled(Paragraph)`
  margin-top: 1rem;
  text-align: center;
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  color: var(--muted-foreground);
  ${onDesktop(css`
    display: none;
  `)}
`;
