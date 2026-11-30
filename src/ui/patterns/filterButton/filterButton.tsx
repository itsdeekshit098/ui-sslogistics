"use client";

import { SlidersHorizontalIcon } from "../../icons";
import { Button } from "../../components/button";
import type { ButtonProps } from "../../components/button";
import { CountBadge, Label } from "./filterButton.styles";

export interface FilterButtonProps extends Omit<ButtonProps, "children" | "icon" | "hiddenLabel"> {
  /** How many filters are on. The badge shows only when there is at least one. */
  count?: number;
  label?: string;
  /** `desktop` hides the words on a narrow screen; `never` is an icon and the badge. */
  showLabel?: "always" | "desktop" | "never";
  iconSize?: number;
}

/** The button that opens a list's filters, with the number that are on. */
export function FilterButton({
  count = 0,
  label = "Filters",
  showLabel = "always",
  iconSize = 16,
  variant = "outline",
  ...props
}: FilterButtonProps) {
  return (
    <Button
      // Without visible words the button still needs a name.
      aria-label={showLabel === "always" ? undefined : label}
      {...props}
      data-ui-filter-button=""
      variant={variant}
      icon={<SlidersHorizontalIcon size={iconSize} />}
    >
      {showLabel !== "never" && <Label $hideOnPhone={showLabel === "desktop"}>{label}</Label>}
      {count > 0 && (
        <CountBadge data-ui="filter-count" $spaced={showLabel !== "never"}>
          {count}
        </CountBadge>
      )}
    </Button>
  );
}
