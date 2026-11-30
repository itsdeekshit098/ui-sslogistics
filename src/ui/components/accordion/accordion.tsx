"use client";

import { createContext, useContext, useId, useMemo, type MouseEvent } from "react";
import { useControllableState } from "../../hooks/useControllableState";
import { Arrow, Content, Description, Heading, Item, Root, Slot, Summary, type Size } from "./accordion.styles";
import type { AccordionItemProps, AccordionProps } from "./accordion.types";

interface Shared {
  /** Same `name` on `details` elements makes the browser keep only one open. */
  groupName: string | undefined;
  iconPosition: "left" | "right";
  size: Size;
}

const AccordionContext = createContext<Shared>({ groupName: undefined, iconPosition: "right", size: "default" });

/** A list of sections that open and close by their headings, built on `details`. */
export function Accordion({
  singleExpand = false,
  iconPosition = "right",
  size = "default",
  bordered = false,
  children,
  ...props
}: AccordionProps) {
  const id = useId();
  const shared = useMemo(
    () => ({ groupName: singleExpand ? `accordion-${id}` : undefined, iconPosition, size }),
    [singleExpand, iconPosition, size, id],
  );
  return (
    <AccordionContext.Provider value={shared}>
      <Root data-ui="accordion" $bordered={bordered} {...props}>
        {children}
      </Root>
    </AccordionContext.Provider>
  );
}

export function AccordionItem({
  title,
  description,
  icon,
  trailing,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
  ...props
}: AccordionItemProps) {
  const { groupName, iconPosition, size } = useContext(AccordionContext);
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const arrow = <Arrow size={16} aria-hidden />;

  return (
    <Item
      data-ui="accordion-item"
      name={groupName}
      open={isOpen}
      onToggle={(event) => {
        const next = event.currentTarget.open;
        if (next !== isOpen) setOpen(next);
      }}
      {...props}
    >
      <Summary
        $size={size}
        $disabled={disabled}
        aria-disabled={disabled || undefined}
        onClick={disabled ? (event: MouseEvent) => event.preventDefault() : undefined}
      >
        {iconPosition === "left" && arrow}
        {icon != null && <Slot aria-hidden>{icon}</Slot>}
        <Heading>
          {title}
          {description != null && <Description>{description}</Description>}
        </Heading>
        {trailing != null && <Slot>{trailing}</Slot>}
        {iconPosition === "right" && arrow}
      </Summary>
      <Content $size={size}>{children}</Content>
    </Item>
  );
}
