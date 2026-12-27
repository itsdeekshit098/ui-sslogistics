"use client";

import { useState } from "react";
import { AccountMenu } from "./accountMenu";
import { AddMenu } from "./addMenu";
import { BellMenu } from "./bellMenu";
import { SearchMenu } from "./searchMenu";
import type { HeaderSearch } from "./desktopHeader.types";
import { Bar, Spacer } from "./desktopHeader.styled";

/** The bar over every desktop page: search, Add, notifications and the account. A role with no lists to search has no search box. */
export function DesktopHeader({ onSearch }: { onSearch: (search: Omit<HeaderSearch, "n">) => void }) {
  // The bell's pop-up lines up with the last button, against the page's edge.
  const [last, setLast] = useState<HTMLElement | null>(null);
  return (
    <Bar data-testid="desktop-header">
      <SearchMenu onSearch={onSearch} />
      <Spacer />
      <AddMenu />
      <BellMenu alignTo={last} />
      <AccountMenu buttonRef={setLast} />
    </Bar>
  );
}
