"use client";

import { useOptionalToast } from "@ui/components/toast";
import { useState } from "react";
import type { ContactModalProps } from "./contactModal";
import { callApi } from "@/lib/callApi";

export function useContactForm({
  clientId,
  contactToEdit,
  onClose,
  onSuccess,
}: Omit<ContactModalProps, "isOpen">) {
  const { toast } = useOptionalToast();
  const isEdit = !!contactToEdit;

  const [name, setName] = useState(contactToEdit?.name ?? "");
  const [role, setRole] = useState(contactToEdit?.role ?? "");
  const [designation, setDesignation] = useState(contactToEdit?.designation ?? "");
  const [phone, setPhone] = useState(contactToEdit?.phone ?? "");
  const [altPhone, setAltPhone] = useState(contactToEdit?.alt_phone ?? "");
  const [email, setEmail] = useState(contactToEdit?.email ?? "");
  const [isPrimary, setIsPrimary] = useState(contactToEdit?.is_primary ?? false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = "Name is required";
    if (phone.trim() && !/^[6-9]\d{9}$/.test(phone.trim())) {
      errors.phone = "Enter a valid 10-digit mobile number";
    }
    if (altPhone.trim() && !/^[6-9]\d{9}$/.test(altPhone.trim())) {
      errors.altPhone = "Enter a valid 10-digit mobile number";
    }
    // The same rule as the server's.
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Enter a valid email address";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setError(null);

    const payload: Record<string, unknown> = {
      name: name.trim(),
      role: role || null,
      designation: designation.trim() || null,
      phone: phone.trim() || null,
      alt_phone: altPhone.trim() || null,
      email: email.trim() || null,
      is_primary: isPrimary,
    };
    if (isEdit) payload.id = contactToEdit!.id;

    const result = await callApi(`/api/clients/${clientId}/contacts`, {
      method: isEdit ? "PUT" : "POST",
      body: payload,
      fallbackError: "Failed to save contact",
    });
    if (result.ok) {
      toast({ title: isEdit ? "Contact updated" : "Contact added", tone: "success" });
      onSuccess();
      onClose();
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return {
    toast,
    isEdit,
    name,
    setName,
    role,
    setRole,
    designation,
    setDesignation,
    phone,
    setPhone,
    altPhone,
    setAltPhone,
    email,
    setEmail,
    isPrimary,
    setIsPrimary,
    loading,
    setLoading,
    error,
    setError,
    fieldErrors,
    setFieldErrors,
    handleSubmit,
  };
}
