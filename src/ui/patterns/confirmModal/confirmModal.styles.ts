import styled, { css } from "styled-components";
import { color, desktop, desktopType, fontSize, fontWeight, mix, phoneType, radius, space } from "../../tokens/tokens";
import { media } from "../../tokens/media";
import { desktopText, locked, phoneText } from "../../styles/mixins";
import { Button } from "../../components/button";
import { ModalBody, ModalContent } from "../../components/modal";
import { Spinner } from "../../components/spinner";
import { SectionCard } from "../../mobile/sectionCard";
import { Trash2Icon } from "../../icons";

// The dialog's red is the theme's destructive colour, so it follows light and dark.
const DANGER = color.destructive;
const DANGER_TINT = mix(color.destructive, 10);

/** A narrower modal with even padding all round. */
export const Content = styled(ModalContent)`
  ${locked(css`
    max-width: 448px;
    padding: 1.5rem;
  `)}
`;

export const Column = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${space[4]};
    text-align: center;
  }
`;

export const IconWrapper = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: ${space[3]};
    border-radius: ${radius.base};
    background-color: ${DANGER_TINT};
  }
`;

export const DefaultIcon = styled(Trash2Icon)`
  @layer ui {
    color: ${DANGER};
  }
`;

export const Title = styled.h3`
  @layer ui {
    font-size: ${fontSize.xl};
    font-weight: ${fontWeight.semibold};
    color: ${color.foreground};
    margin: 0;
  }
`;

export const Description = styled.p`
  @layer ui {
    font-size: ${fontSize.sm};
    color: ${color.mutedForeground};
    margin-top: ${space[1]};
  }
`;

export const ErrorBanner = styled.div`
  @layer ui {
    width: 100%;
    background-color: ${DANGER_TINT};
    border: 1px solid ${mix(color.destructive, 30)};
    color: ${color.destructiveSubtleForeground};
    font-size: ${fontSize.xs};
    padding: ${space[2.5]} ${space[3]};
    border-radius: ${radius.input};
  }
`;

export const Actions = styled.div`
  @layer ui {
    display: flex;
    gap: ${space[3]};
    width: 100%;
  }
`;

export const ActionButton = styled(Button)`
  @layer ui {
    flex: 1;
  }
`;

export const ButtonSpinner = styled(Spinner)`
  @layer ui {
    margin-right: ${space[2]};
  }
`;

// ── On a phone, with `phone` given ──

export const PhoneContent = styled(ModalContent)`
  ${locked(css`
    max-width: 448px;
  `)}
`;

/** The record in its white card. Between a sheet and 768px the dialog is white too, so it gets an edge. */
export const RecordCard = styled(SectionCard)`
  @layer ui {
    /* Clear of the round close button above it. */
    margin-top: ${space[1.5]};
    border-radius: ${radius.phoneCard};
    ${media.sm} {
      border: 1px solid ${color.border};
    }
  }
`;

export const WhatHappens = styled.p`
  @layer ui {
    margin: 0;
    padding-inline: ${space[1]};
    ${phoneText(phoneType.body)}
    color: ${color.mutedForeground};
    overflow-wrap: anywhere;
  }
`;

/** Narrower than the red button, which carries the longer words. */
export const KeepButton = styled(ActionButton)`
  && {
    flex: 0.7 1 0;
  }
`;

// ── From 768px ──

export const DesktopContent = styled(ModalContent)`
  ${locked(css`
    max-width: 480px;
  `)}
`;

export const DesktopBody = styled(ModalBody)`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${space[4]};
  }
`;

/** What the action touches: who, when, how much. */
export const Facts = styled.dl`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${space[2]};
    margin: 0;
    padding: ${space[3.5]} ${space[4]};
    border: 1px solid ${color.border};
    border-radius: ${desktop.radiusBox};
  }
`;

export const Fact = styled.div`
  @layer ui {
    display: flex;
    justify-content: space-between;
    gap: ${space[4]};
    ${desktopText(desktopType.body)}
    & > dt {
      flex-shrink: 0;
      color: ${color.mutedForeground};
    }
    & > dd {
      margin: 0;
      min-width: 0;
      font-weight: ${fontWeight.semibold};
      text-align: right;
      overflow-wrap: anywhere;
    }
  }
`;

export const DesktopText = styled.p<{ $quiet?: boolean }>`
  @layer ui {
    margin: 0;
    ${desktopText(desktopType.body)}
    color: ${(p) => (p.$quiet ? color.mutedForeground : color.foreground)};
    overflow-wrap: anywhere;
  }
`;
