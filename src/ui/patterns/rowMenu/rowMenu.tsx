"use client";

import type { ReactNode } from "react";
import { Button } from "../../components/button";
import { Menu, type MenuItem } from "../../components/menu";
import { MoreHorizontalIcon } from "../../icons";
import { End } from "./rowMenu.styles";

export interface RowMenuProps {
  /** What the menu is for, read out with "More actions": "Anitha Rao". */
  name: string;
  /** Falsy entries are left out, so a role check can sit in the list. */
  items: (MenuItem | false | null | undefined)[];
  "data-testid"?: string;
}

/** The "⋯" at the end of a table row. Draws nothing when the person may do nothing. */
export function RowMenu({ name, items, "data-testid": testId }: RowMenuProps) {
  const shown = items.filter((item): item is MenuItem => Boolean(item));
  if (shown.length === 0) return null;
  return (
    <Menu
      label={`Actions for ${name}`}
      items={shown}
      trigger={({ ref, ...props }) => (
        <Button ref={ref as React.Ref<HTMLButtonElement>} variant="ghost" icon={<MoreHorizontalIcon size={18} />} hiddenLabel data-testid={testId} {...props}>
          More actions for {name}
        </Button>
      )}
    />
  );
}

/** A row's main button and its "⋯", at the right end. */
export function RowEnd({ children }: { children: ReactNode }) {
  return <End>{children}</End>;
}
