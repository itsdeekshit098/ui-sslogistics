"use client";

import { useIsMobile } from "@ui/hooks/useIsMobile";
import { Modal, ModalDescription, ModalTitle } from "@ui/components/modal";
import { plateText } from "@ui/utils/spacedPlate";
import { AttachmentsPanel } from "@/components/attachmentsPanel";
import type { VehicleImagesModalProps } from "./vehicleImagesModal.types";
import { Note, StyledModalBody, StyledModalHeader, StyledModalContent } from "./vehicleImagesModal.styled";

/** The photos worth having if there is damage. Each is saved as the photo's caption. */
const PLACES = ["Front", "Back", "Left side", "Right side", "Inside", "Other"];

/** Photos for one vehicle — a many-files gallery, separate from the six
 * fixed document slots in `documentModal` (RC, insurance, etc). */
export function VehicleImagesModal({ isOpen, onClose, vehicleId, vehicleNumber, canManage }: VehicleImagesModalProps) {
  const isMobile = useIsMobile();
  const panel = isOpen && <AttachmentsPanel ownerType="vehicle" ownerId={vehicleId} canManage={canManage} accept="image/*" layout="grid" places={PLACES} />;

  if (!isMobile)
    return (
      <Modal
        open={isOpen}
        onOpenChange={(open) => !open && onClose()}
        width={640}
        title={`Photos · ${plateText(vehicleNumber)}`}
        description={canManage ? "Photos are made smaller for you, so any size is fine." : undefined}
        primaryAction={{ label: "Done", onClick: onClose }}
      >
        {panel}
        {canManage && <Note>Clear photos help if there is damage or an insurance claim.</Note>}
      </Modal>
    );

  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <StyledModalContent>
        <StyledModalHeader>
          <ModalTitle>Vehicle photos</ModalTitle>
          <ModalDescription>
            {vehicleNumber} · Add clear exterior, interior, and condition photos
          </ModalDescription>
        </StyledModalHeader>
        <StyledModalBody>{panel}</StyledModalBody>
      </StyledModalContent>
    </Modal>
  );
}

export default VehicleImagesModal;
