"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import Link from "next/link";
import { ArrowLeftIcon } from "@ui/icons";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { Form } from "@ui/components/form";
import { Button } from "@ui/components/button";
import { Spinner } from "@ui/components/spinner";
import Image from "next/image";
import { onDesktop, onPhone, tapArea } from "@ui/styles/mixins";
import { KEYBOARD_UP } from "@ui/styles/keyboard";
import { desktop } from "@ui/tokens/tokens";

export const Row = styled(Box)`
  position: relative;
  display: flex;
  /* dvh: in the iPhone home-screen app 100vh counts the clock area too, and
     would push the form down and cut off the page's foot. */
  height: 100dvh;
  /* The page itself does not scroll (globals.css), so this does: on a phone
     held sideways, or with the keyboard up, the form is taller than the room. */
  overflow-y: auto;
  align-items: center;
  align-items: safe center;
  justify-content: center;
  ${KEYBOARD_UP} & {
    padding-bottom: calc(var(--keyboard) + 1rem);
  }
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

/* Plain media queries: `onDesktop` writes into the library's layer, where
   the unlayered rules above would beat it. */

/* ── Desktop: two halves, the brand on the left and the form on the right ── */

export const LoginPage = styled(Row)`
  @media (width >= 48rem) {
    align-items: stretch;
    padding: 0;
    background-color: var(--card);
  }
`;

export const BrandHalf = styled(Box)`
  display: none;
  @media (width >= 48rem) {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    justify-content: space-between;
    gap: 2rem;
    padding: 3.5rem;
    background-color: var(--sidebar-background);
    color: var(--sidebar-foreground);
  }
`;

export const BrandLogo = styled(Image)`
  width: 230px;
  height: 48px;
  object-fit: contain;
  object-position: left;
`;

export const BrandLine = styled(Paragraph)`
  max-width: 27.5rem;
  margin: 0;
  font-size: 2rem;
  line-height: 2.625rem;
  font-weight: 600;
  letter-spacing: -0.6px;
`;

export const BrandNote = styled(Paragraph)`
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.25rem;
  color: var(--sidebar-muted);
`;

export const FormHalf = styled(Box)`
  display: contents;
  @media (width >= 48rem) {
    display: flex;
    min-width: 0;
    flex: 1;
    /* As tall as the window, or as the form when that is taller, so it scrolls instead of being cut off. */
    height: max-content;
    min-height: 100%;
    align-items: center;
    justify-content: center;
    padding: 5rem 3.5rem;
  }
`;

export const LoginBox = styled(Box2)`
  @media (width >= 48rem) {
    max-width: 23.75rem;
    padding: 0;
    border: 0;
    box-shadow: none;
  }
`;

export const HomeLink = styled(AppLoginLink1)`
  @media (width >= 48rem) {
    top: 2rem;
    right: 2rem;
    left: auto;
  }
`;

/** The phone's logo and its message box; desktop has its own. */
export const PhoneBrand = styled(Box3)`
  @media (width >= 48rem) {
    display: none;
  }
`;

export const PhoneMessage = styled(Box4)`
  @media (width >= 48rem) {
    display: none;
  }
`;

export const DesktopTitle = styled(Heading)`
  display: none;
  @media (width >= 48rem) {
    display: block;
    margin: 0 0 1.25rem;
    font-size: 1.75rem;
    line-height: 2.25rem;
    font-weight: 600;
    letter-spacing: -0.5px;
  }
`;

export const DesktopMessage = styled(Box)`
  display: none;
  @media (width >= 48rem) {
    display: block;
    margin-bottom: 1.25rem;
  }
`;

/** A star like FormField's own; on a phone these fields have never had one. */
export const Star = styled(Text)`
  color: var(--destructive);
  @media (width < 48rem) {
    display: none;
  }
`;

export const LoginForm2 = styled(StyledForm)`
  @media (width >= 48rem) {
    :where(& > :not(:last-child)) {
      margin-block-end: 1.25rem;
    }
  }
`;

export const SubmitButton = styled(StyledButton2)`
  @media (width >= 48rem) {
    height: 2.75rem;
    padding-block: 0;
  }
`;

export const ForgotLine = styled(Paragraph)`
  display: none;
  @media (width >= 48rem) {
    display: block;
    margin: 1.25rem 0 0;
    font-size: 0.875rem;
    line-height: 1.25rem;
    color: var(--muted-foreground);
  }
`;

/* ── Desktop: Choose your password, one card on the page ── */

export const PasswordPage = styled(Row)`
  @media (width >= 48rem) {
    padding: 3.5rem;
    background-color: var(--background);
  }
`;

export const PasswordCard = styled(Box2)`
  @media (width >= 48rem) {
    max-width: 27.5rem;
    border-radius: ${desktop.radiusCard};
    box-shadow: none;
  }
`;

export const PasswordHead = styled(Box3)`
  @media (width >= 48rem) {
    margin-bottom: 1.25rem;
    text-align: left;
    & > img {
      display: none;
    }
  }
`;
