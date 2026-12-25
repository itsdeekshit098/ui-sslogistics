"use client";

import { Alert } from "../../components/alert";
import { Modal, ModalBody, ModalFooter, ModalHeader, ModalTitle } from "../../components/modal";
import { useIsMobile } from "../../hooks/useIsMobile";
import { ListRow } from "../../mobile/listRow";
import {
  ActionButton,
  Actions,
  ButtonSpinner,
  Column,
  Content,
  DefaultIcon,
  Description,
  ErrorBanner,
  IconWrapper,
  KeepButton,
  PhoneContent,
  RecordCard,
  Title,
  WhatHappens,
} from "./confirmModal.styles";
import type { ConfirmModalProps } from "./confirmModal.types";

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
