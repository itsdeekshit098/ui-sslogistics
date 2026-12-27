"use client";

import { Fragment, useState, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { HeaderSearch } from "./desktopHeader.types";

/**
 * A list reads its search from the address only when it opens. When the top
 * bar searches the list that is already open, this starts the page again once
 * the address holds the new search; every other change of address leaves it be.
 */
export function SearchReload({ search, children }: { search: HeaderSearch | null; children: ReactNode }) {
  const pathname = usePathname();
  const inAddress = useSearchParams().get("search");
  const [applied, setApplied] = useState(0);
  if (search && search.n !== applied && search.path === pathname && search.query === inAddress) setApplied(search.n);
  return <Fragment key={applied}>{children}</Fragment>;
}
