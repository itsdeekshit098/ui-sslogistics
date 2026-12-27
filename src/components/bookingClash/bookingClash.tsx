"use client";

import { Modal, ModalBody, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@ui/components/modal";
import { ListRow } from "@ui/mobile/listRow";
import { RouteIcon } from "@ui/icons";
import { Content, Group, GroupName, Groups, Trips, Why } from "./bookingClash.styled";
import type { BookingClashProps } from "./bookingClash.types";
import { clashDays, clashGroups, clashRow, clashTitle, clashWhy } from "./bookingClash.utils";

/**
 * Asked over the booking form, or the driver list, when the server finds the
 * vehicle or the driver on another trip those days: pick another, or book it
 * all the same (two short trips fit in one day). Both are asked about at once,
 * and a trip that keeps both busy is shown once.
 */
export function BookingClash({ clashes, startDate, endDate, saving, onClose, onChooseAnother, onBookAnyway }: BookingClashProps) {
  const open = clashes.length > 0;
  return (
    <Modal open={open} onOpenChange={(next) => !next && onClose()} nested busy={saving}>
      <Content>
        <ModalHeader>
          <ModalTitle>{clashTitle(clashes)}</ModalTitle>
          <ModalDescription>Your trip is on {startDate ? clashDays(startDate, endDate) : "these days"}</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <Why>{clashWhy(clashes, !(endDate && endDate > startDate))}</Why>
          <Groups data-testid="booking-clash-trips">
            {clashGroups(clashes).map(({ key, heading, trips }) => (
              <Group key={key} data-testid={`booking-clash-${key}`}>
                {heading && <GroupName>{heading}</GroupName>}
                <Trips variant="list">
                  {trips.map((clash) => {
                    const row = clashRow(clash);
                    return <ListRow key={clash.id} icon={<RouteIcon size={20} />} tone="warning" title={row.route} lines={row.lines} />;
                  })}
                </Trips>
              </Group>
            ))}
          </Groups>
        </ModalBody>
        <ModalFooter
          busy={saving}
          secondaryAction={{ label: "Book anyway", onClick: onBookAnyway, loading: saving, closes: false, "data-testid": "booking-clash-anyway" }}
          primaryAction={{ label: "Choose another", onClick: onChooseAnother, "data-testid": "booking-clash-another" }}
        />
      </Content>
    </Modal>
  );
}
