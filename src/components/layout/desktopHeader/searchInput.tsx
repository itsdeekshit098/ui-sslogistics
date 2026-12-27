"use client";

import styled from "styled-components";
import { ButtonBase } from "@ui/components/buttonBase";
import { Input } from "@ui/components/input";
import { XIcon } from "@ui/icons";
import { color, desktop } from "@ui/tokens/tokens";

/* The pop-up itself is the box, so the field inside it has no edge of its own. */
const Field = styled(Input)`
  height: 100%;
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  font-size: 1rem;
  color: ${color.foreground};
  box-shadow: none;
  &:focus,
  &:focus-visible {
    outline: none;
    box-shadow: none;
  }
  &::-webkit-search-cancel-button {
    display: none;
  }
`;

const Close = styled(ButtonBase)`
  display: flex;
  width: 2.25rem;
  height: 2.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: ${desktop.radiusControl};
  cursor: pointer;
  &:hover {
    background-color: ${color.muted};
  }
  &:focus-visible {
    outline: 2px solid ${color.ring};
    outline-offset: -2px;
  }
`;

export function SearchInput({ value, onChange, onClose }: { value: string; onChange: (value: string) => void; onClose: () => void }) {
  return (
    <>
      <Field
        type="search"
        aria-label="Search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={100}
        enterKeyHint="search"
        autoComplete="off"
        autoFocus
        data-testid="header-search-input"
      />
      <Close type="button" aria-label="Close search" onClick={onClose}>
        <XIcon size={16} />
      </Close>
    </>
  );
}
