import type { ComponentPropsWithRef, ReactNode } from "react";

export interface AccordionProps extends ComponentPropsWithRef<"div"> {
  /** Opening one section closes the others. */
  singleExpand?: boolean;
  /** Where the open/close arrow sits. Default `right`. */
  iconPosition?: "left" | "right";
  size?: "sm" | "default" | "lg";
  /** A border around the whole list, not only lines between sections. */
  bordered?: boolean;
}

export interface AccordionItemProps extends Omit<ComponentPropsWithRef<"details">, "title" | "open" | "onToggle"> {
  /** The always-visible heading. */
  title: ReactNode;
  /** A smaller second line under the heading. */
  description?: ReactNode;
  /** An icon before the heading. */
  icon?: ReactNode;
  /** Something at the end of the heading row: a count, a status badge. */
  trailing?: ReactNode;
  /** Open or closed, if the caller keeps that state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Shown but cannot be opened or closed. */
  disabled?: boolean;
}
