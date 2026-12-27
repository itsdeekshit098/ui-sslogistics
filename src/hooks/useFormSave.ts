"use client";

import { useState } from "react";
import { useSavedToast } from "@/hooks/useSavedToast";

/**
 * One save at a time for a desktop form, with the refusal kept on screen until
 * the next try. `send` answers the refusal's words, or null once it is saved.
 */
export function useFormSave(onSaved: () => void, onClose: () => void) {
  const saved = useSavedToast();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (send: () => Promise<string | null>, message: string) => {
    if (saving) return;
    setSaving(true);
    setError(null);
    const failure = await send();
    setSaving(false);
    if (failure) {
      setError(failure);
      return;
    }
    saved(message, message);
    onSaved();
    onClose();
  };
  return { saving, error, run };
}
