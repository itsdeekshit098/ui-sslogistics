"use client";

import { useState } from "react";
import type { Entity } from "@/components/entitiesPage/entitiesPage.types";
import { EntityModal } from "@/components/entityModal";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { entitiesList } from "@/store/lists";
import { Combobox, ComboboxFooterAction } from "@ui/components/combobox";
import { PlusIcon } from "@ui/icons";

export interface EntityPickerProps {
  id: string;
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  clearable?: boolean;
}

/** One of the firms or people, or a new one added on the spot. */
export function EntityPicker({ id, value, onChange, disabled = false, invalid = false, clearable = false }: EntityPickerProps) {
  const { list, loading, error } = useStoredList(entitiesList);
  const [adding, setAdding] = useState(false);
  return (
    <>
      <Combobox<Entity>
        id={id}
        options={list}
        value={value}
        onValueChange={onChange}
        getOptionLabel={(e) => e.name}
        getOptionValue={(e) => String(e.id)}
        getOptionDescription={(e) => (e.entity_kind === "FIRM" ? "Firm" : "Person")}
        placeholder={loading ? "Loading…" : "Firm or person"}
        emptyMessage={listEmptyMessage(error, "No firm or person matches.")}
        disabled={disabled || loading}
        invalid={invalid}
        clearable={clearable}
        footer={
          <ComboboxFooterAction onPointerDown={(e) => e.stopPropagation()} onClick={() => setAdding(true)}>
            <PlusIcon size={16} />
            Add a new firm or person
          </ComboboxFooterAction>
        }
      />
      <EntityModal nested isOpen={adding} onClose={() => setAdding(false)} onSuccess={(entity) => onChange(String(entity.id))} />
    </>
  );
}
