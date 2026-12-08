"use client";

import { forwardRef } from "react";
import { SearchIcon } from "../../icons";
import { Field, Hint } from "./searchLauncher.styles";
import type { SearchLauncherProps } from "./searchLauncher.types";

/**
 * A search field that is really a button: tapping it opens the search
 * screen, which has the real input. Home's hero and every module's list use
 * it so search always starts in one place.
 */
export const SearchLauncher = forwardRef<HTMLElement, SearchLauncherProps>(function SearchLauncher(
  { placeholder, href, onClick, linkAs, variant = "default", testId, ...props },
  ref,
) {
  const as = href ? (linkAs ?? "a") : "button";
  return (
    <Field
      ref={ref as never}
      as={as}
      href={href}
      onClick={onClick}
      type={as === "button" ? "button" : undefined}
      data-ui="search-launcher"
      data-testid={testId}
      $variant={variant}
      {...props}
    >
      <SearchIcon size={20} />
      <Hint>{placeholder}</Hint>
    </Field>
  );
});
