"use client";

import { Modal, ModalDescription, ModalTitle } from "@ui/components/modal";
import { AttachmentsPanel } from "@/components/attachmentsPanel";
import type { VehicleImagesModalProps } from "./vehicleImagesModal.types";
import { StyledModalBody, StyledModalHeader, StyledModalContent } from "./vehicleImagesModal.styled";

/** Photos for one vehicle — a many-files gallery, separate from the six
 * fixed document slots in `documentModal` (RC, insurance, etc). */
export function VehicleImagesModal({
  isOpen,
  onClose,
  vehicleId,
  vehicleNumber,
  canManage,
}: VehicleImagesModalProps) {
  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <StyledModalContent>
        <StyledModalHeader>
          <ModalTitle>Vehicle photos</ModalTitle>
          <ModalDescription>
            {vehicleNumber} · Add clear exterior, interior, and condition photos
          </ModalDescription>
        </StyledModalHeader>
        <StyledModalBody>
          {isOpen && (
            <AttachmentsPanel
              ownerType="vehicle"
              ownerId={vehicleId}
              canManage={canManage}
              accept="image/*"
              layout="grid"
            />
          )}
        </StyledModalBody>
      </StyledModalContent>
    </Modal>
  );
}

export default VehicleImagesModal;
