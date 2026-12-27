"use client";

import { driversList } from "@/store/lists";
import { phoneDigits } from "@/lib/phone";
import { useAppDispatch } from "@/store/hooks";
import { useOptionalToast } from "@ui/components/toast";
import { FormField, WideSlot } from "@ui/components/formField";
import { Alert } from "@ui/components/alert";
import { Avatar } from "@ui/components/avatar";
import { Button } from "@ui/components/button";
import { Paragraph } from "@ui/components/text";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { FormNotice } from "@ui/patterns/formNotice";
import { RecordBox } from "@ui/patterns/recordParts";
import { FieldStack } from "@/components/desktopParts";
import { spacedPhone } from "@/components/driversPage/driverPhoneRow.utils";
import { SaveIcon } from "@ui/icons";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import type { AddDriverModalProps } from "./addDriverModal.types";
import { Input } from "@ui/components/input";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { Box2, Item, Paragraph2, Paragraph3, Stack, Text2, Text3, Stack2, StyledModalContent, StyledError } from "./addDriverModal.styled";

const PHONE_REGEX = /^[6-9]\d{9}$/;

/** A driver the server thinks might be the person being added. */
interface SimilarDriver {
  id: number;
  name: string;
  place: string | null;
  phone: string | null;
  dl_number?: string | null;
  is_active: boolean;
}

const AddDriverForm: React.FC<{
  onClose: () => void;
  onSuccess: AddDriverModalProps["onSuccess"];
  driverToEdit?: AddDriverModalProps["driverToEdit"];
  onOpenExisting?: AddDriverModalProps["onOpenExisting"];
}> = ({ onClose, onSuccess, driverToEdit, onOpenExisting }) => {
  const isMobile = useIsMobile();
  const { toast } = useOptionalToast();
  const dispatch = useAppDispatch();
  const isEdit = !!driverToEdit;

  const [formData, setFormData] = useState({
    name: driverToEdit?.name || "",
    phone: driverToEdit?.phone || "",
    place: driverToEdit?.place || "",
    dl_number: driverToEdit?.dl_number || "",
    photo_url: driverToEdit?.photo_url || "",
  });

  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  // Drivers with a similar name, from the server. Shown so the person adding
  // can see who they might be duplicating and decide; an exact name or a
  // repeated DL is refused outright and never lands here.
  const [similar, setSimilar] = useState<SimilarDriver[] | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id } = e.target;
    const value = id === "phone" ? phoneDigits(e.target.value) : e.target.value;
    setFormData((prev) => ({ ...prev, [id]: value }));
    setFieldErrors((prev) => ({ ...prev, [id]: "" }));
    setSubmitError(null);
    // Editing the name makes the previous warning stale.
    if (id === "name") setSimilar(null);
  };

  const handleSubmit = async (confirmSimilar = false) => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = isMobile ? "Name is required" : "Enter the name";
    }

    if (formData.phone.trim() && !PHONE_REGEX.test(formData.phone.trim())) {
      errors.phone = isMobile ? "Invalid Indian mobile number (10 digits)" : "Enter a 10-digit mobile number";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const fields = {
      name: formData.name.trim(),
      phone: formData.phone.trim() || undefined,
      place: formData.place.trim() || undefined,
      dl_number: formData.dl_number.trim() || undefined,
      photo_url: formData.photo_url.trim() || undefined,
    };
    const result = await callApi<{ driver: Parameters<AddDriverModalProps["onSuccess"]>[0] }>("/api/drivers", {
      method: isEdit && driverToEdit ? "PUT" : "POST",
      body:
        isEdit && driverToEdit
          ? { id: driverToEdit.id, ...fields }
          : { ...fields, ...(confirmSimilar ? { confirm_similar: true } : {}) },
      fallbackError: "Failed to save driver",
    });
    setLoading(false);

    if (result.ok) {
      toast({ title: isEdit ? "Driver updated" : "Driver added", tone: "success" });
      // Every dropdown that offers this list shows the change: a new record is
      // added to the stored list; an edit clears it so it loads again.
      dispatch(isEdit ? driversList.clear() : driversList.add(result.data.driver));
      onSuccess(result.data.driver);
      onClose();
    } else if (result.code === "SIMILAR_DRIVER_EXISTS") {
      // Not a failure: the server is asking whether this is the same person.
      setSimilar((result.details?.similar as SimilarDriver[] | undefined) ?? []);
      setSubmitError(null);
    } else {
      setSubmitError(result.error);
      setSimilar(null);
    }
  };

  // From 768px the question takes the form's place; Go back brings the form back as it was typed.
  if (!isMobile && similar && similar.length > 0) {
    const one = similar.length === 1 ? similar[0] : null;
    return (
      <>
        <ModalHeader>
          <ModalTitle>{one ? "Is this the same person?" : "Is it one of these people?"}</ModalTitle>
          <ModalDescription>You typed a name close to {one ? "one" : "ones"} you already have</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <FieldStack>
            {similar.map((row) => (
              <RecordBox
                key={row.id}
                icon={<Avatar name={row.name} />}
                title={row.name}
                sub={[row.place, spacedPhone(row.phone), row.dl_number && `licence ${row.dl_number}`, row.is_active ? null : "not active"].filter(Boolean).join(" · ")}
                action={
                  onOpenExisting && (
                    <Button
                      variant={one ? "default" : "outline"}
                      disabled={loading}
                      onClick={() => {
                        onClose();
                        onOpenExisting(row);
                      }}
                    >
                      Yes, open them
                    </Button>
                  )
                }
              />
            ))}
            <Paragraph>If it is the same person, {onOpenExisting ? "open them" : "go back and choose them from the list"} instead. Two entries would split their attendance and pay.</Paragraph>
            {submitError && <Alert tone="danger">{submitError}</Alert>}
          </FieldStack>
        </ModalBody>
        <ModalFooter
          secondaryAction={{ label: "Go back", closes: false, onClick: () => setSimilar(null) }}
          primaryAction={{ label: loading ? "Saving…" : "No, add a new driver", variant: "outline", onClick: () => handleSubmit(true), loading }}
        />
      </>
    );
  }

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isMobile ? (isEdit ? "Edit Driver" : "Add New Driver") : isEdit ? `Edit ${driverToEdit?.name}` : "Add a driver"}</ModalTitle>
        {isMobile ? (
          <ModalDescription>{isEdit ? "Update driver details." : "Create a new driver profile."}</ModalDescription>
        ) : (
          !isEdit && <ModalDescription>Only the name is needed. The rest can wait.</ModalDescription>
        )}
      </ModalHeader>

      <ModalBody>
        <Stack2>
        {/* Name */}
        <FormField wideAt={1} wideSpan={6} label="Name" required htmlFor="name" error={fieldErrors.name}>
          {(control) => (
            <Input {...control} disabled={loading}
              placeholder={isMobile ? "Driver name" : "Full name"}
              value={formData.name}
              onChange={handleChange}
            />
          )}
        </FormField>

        {/* Phone */}
        <FormField wideAt={2} wideSpan={3} wideLabel="Phone" label="Phone Number" htmlFor="phone" error={fieldErrors.phone}>
          {(control) => (
            <Input {...control} disabled={loading}
              type="tel"
              inputMode="numeric"
              maxLength={10}
              autoComplete="tel"
              placeholder={isMobile ? "10-digit mobile number" : "10-digit mobile"}
              value={formData.phone}
              onChange={handleChange}
            />
          )}
        </FormField>

        {/* Place */}
        <FormField wideAt={3} wideSpan={3} wideLabel="Place" label="Place / Address" htmlFor="place">
          {(control) => (
            <Input {...control} disabled={loading}
              placeholder="City or area"
              value={formData.place}
              onChange={handleChange}
            />
          )}
        </FormField>

        {/* DL Number */}
        <FormField wideAt={4} wideSpan={6} wideLabel="Licence number" label="DL Number" htmlFor="dl_number">
          {(control) => (
            <Input {...control} disabled={loading}
              placeholder={isMobile ? "Driving licence number" : "TS0920110045678"}
              value={formData.dl_number}
              onChange={handleChange}
            />
          )}
        </FormField>

        {/* Photo URL */}
        <FormField wideAt={5} wideSpan={6} wideLabel="Photo link" optional label="Photo URL" htmlFor="photo_url">
          {(control) => (
            <Input {...control} disabled={loading}
              placeholder={isMobile ? "Paste a photo link" : "https://"}
              value={formData.photo_url}
              onChange={handleChange}
            />
          )}
        </FormField>

        {!isMobile && (
          <WideSlot at={6}>
            {!isEdit && <Alert tone="info">After saving, set their salary, so their pay is worked out from the first day.</Alert>}
          </WideSlot>
        )}
        {!isMobile && (
          <WideSlot at={7}>
            <FormNotice problems={Object.values(fieldErrors).filter(Boolean).length} error={submitError} onRetry={() => void handleSubmit()} retrying={loading} />
          </WideSlot>
        )}
        {isMobile && submitError && (
          <StyledError tone="danger" scrollIntoView>
            {submitError}
          </StyledError>
        )}

        {isMobile && similar && similar.length > 0 && (
          <Box2
            role="alert"
          >
            <Paragraph2>
              {similar.length === 1
                ? "A driver with a similar name already exists"
                : `${similar.length} drivers with similar names already exist`}
            </Paragraph2>
            <Stack>
              {similar.map((row) => (
                <Item key={row.id}>
                  <Text2>{row.name}</Text2>
                  {[row.place, row.phone, row.is_active ? null : "inactive"]
                    .filter(Boolean)
                    .map((part) => (
                      <Text3 key={String(part)}>
                        {" · "}
                        {part}
                      </Text3>
                    ))}
                </Item>
              ))}
            </Stack>
            <Paragraph3>
              If this is the same person, cancel and use the existing driver — adding a second
              row splits their attendance and salary. If it is someone else, add them anyway.
            </Paragraph3>
          </Box2>
        )}
        </Stack2>
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: isMobile ? (similar !== null ? "Add anyway" : isEdit ? "Update Driver" : "Save Driver") : loading ? "Saving…" : isEdit ? "Save changes" : "Save driver", onClick: () => handleSubmit(similar !== null), icon: <SaveIcon size={16} />, loading: loading }}
      />
    </>
  );
};

const AddDriverModal: React.FC<AddDriverModalProps> = (props) => {
  const {
    isOpen,
    onClose,
    onSuccess,
    mode = "standalone",
    driverToEdit,
  } = props;

  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()} nested={mode === "nested"}>
      <StyledModalContent>
        {isOpen && (
          <AddDriverForm
            onClose={onClose}
            onSuccess={onSuccess}
            driverToEdit={driverToEdit}
            onOpenExisting={props.onOpenExisting}
          />
        )}
      </StyledModalContent>
    </Modal>
  );
};

export default AddDriverModal;
