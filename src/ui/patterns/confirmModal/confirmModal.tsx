"use client";

import type { ReactNode } from "react";
import { Alert } from "../../components/alert";
import { Button } from "../../components/button";
import { Modal, ModalBody, ModalFooter, ModalHeader, ModalTitle } from "../../components/modal";
import { useIsMobile } from "../../hooks/useIsMobile";
import { ListRow, type ListRowProps } from "../../mobile/listRow";
import { RecordBox } from "../recordParts";
import {
  ActionButton,
  Actions,
  ButtonSpinner,
  Column,
  Content,
  DefaultIcon,
  DesktopBody,
  DesktopContent,
  DesktopText,
  Description,
  ErrorBanner,
  Fact,
  Facts,
  IconWrapper,
  KeepButton,
  PhoneContent,
  RecordCard,
  Title,
  WhatHappens,
} from "./confirmModal.styles";
import type { ConfirmModalProps } from "./confirmModal.types";

/** The phone card's lines on a wide screen: one under the other, plain. */
function RecordLines({ lines }: { lines: ListRowProps["lines"] }) {
  const shown = (lines ?? []).map((line) => (line && typeof line === "object" && "content" in line ? line.content : (line as ReactNode))).filter(Boolean);
  return shown.map((line, i) => <div key={i}>{line}</div>);
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isLoading = false,
  confirmDisabled = false,
  error = null,
  icon,
  children,
  facts,
  phone,
}: ConfirmModalProps) {
  const isMobile = useIsMobile();

  if (isMobile && phone) {
    return (
      <Modal open={isOpen} onOpenChange={(open) => !open && onClose()} busy={isLoading}>
        <PhoneContent>
          <ModalHeader>
            <ModalTitle>{phone.title}</ModalTitle>
          </ModalHeader>
          <ModalBody>
            {error && (
              <Alert tone="danger" size="sm" scrollIntoView>
                {error}
              </Alert>
            )}
            <RecordCard variant="list" data-ui="phone-card" testId="confirm-record">
              <ListRow icon={phone.icon} initials={phone.initials} tone={phone.tone} title={phone.name} lines={phone.lines} />
            </RecordCard>
            {phone.warning && <Alert tone="warning">{phone.warning}</Alert>}
            <WhatHappens>{phone.text}</WhatHappens>
          </ModalBody>
          <ModalFooter>
            <KeepButton
              data-testid="components-confirmModal-confirmModal-button-1"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Keep it
            </KeepButton>
            <ActionButton
              data-testid="components-confirmModal-confirmModal-button-2"
              variant="destructive"
              onClick={onConfirm}
              loading={isLoading}
              disabled={confirmDisabled}
            >
              {phone.confirmText}
            </ActionButton>
          </ModalFooter>
        </PhoneContent>
      </Modal>
    );
  }

  if (!isMobile) {
    const wideText = phone?.wideText === undefined ? phone?.text : phone.wideText;
    return (
      <Modal open={isOpen} onOpenChange={(open) => !open && onClose()} busy={isLoading}>
        <DesktopContent>
          <ModalHeader>
            <ModalTitle>{phone?.title ?? title}</ModalTitle>
          </ModalHeader>
          <DesktopBody>
            {error && (
              <Alert tone="danger" size="sm" scrollIntoView>
                {error}
              </Alert>
            )}
            {facts && facts.length > 0 && (
              <Facts data-testid="confirm-facts">
                {facts.map((fact) => (
                  <Fact key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </Fact>
                ))}
              </Facts>
            )}
            {phone ? (
              <>
                <RecordBox data-testid="confirm-record" title={phone.name} sub={<RecordLines lines={phone.lines} />} />
                {phone.warning && <Alert tone="warning">{phone.warning}</Alert>}
                {wideText && <DesktopText $quiet>{wideText}</DesktopText>}
              </>
            ) : (
              <DesktopText>{description}</DesktopText>
            )}
            {children}
          </DesktopBody>
          <ModalFooter>
            <Button
              data-testid="components-confirmModal-confirmModal-button-1"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              {phone ? (phone.keepText ?? "Keep it") : cancelText}
            </Button>
            <Button
              data-testid="components-confirmModal-confirmModal-button-2"
              variant="destructive"
              onClick={onConfirm}
              loading={isLoading}
              disabled={confirmDisabled}
            >
              {phone?.confirmText ?? confirmText}
            </Button>
          </ModalFooter>
        </DesktopContent>
      </Modal>
    );
  }

  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()} busy={isLoading}>
      <Content>
        <Column>
          <IconWrapper>{icon ? icon : <DefaultIcon size={24} />}</IconWrapper>
          <div>
            <Title>{title}</Title>
            <Description>{description}</Description>
          </div>

          {error && <ErrorBanner role="alert">{error}</ErrorBanner>}

          {children}

          <Actions>
            <ActionButton
              data-testid="components-confirmModal-confirmModal-button-1"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              {cancelText}
            </ActionButton>
            <ActionButton
              data-testid="components-confirmModal-confirmModal-button-2"
              variant="destructive"
              onClick={onConfirm}
              disabled={isLoading || confirmDisabled}
            >
              {isLoading && <ButtonSpinner size="sm" />}
              {confirmText}
            </ActionButton>
          </Actions>
        </Column>
      </Content>
    </Modal>
  );
}
