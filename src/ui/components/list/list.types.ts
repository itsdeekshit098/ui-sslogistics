import type { ComponentPropsWithRef } from "react";

export type ListProps<E extends "ul" | "ol" = "ul"> = {
  /** `ul` for a bulleted or plain list, `ol` where the order matters. */
  as?: E;
} & Omit<ComponentPropsWithRef<E>, "as">;

export type ListItemProps = ComponentPropsWithRef<"li">;
export type DescriptionListProps = ComponentPropsWithRef<"dl">;
export type DescriptionTermProps = ComponentPropsWithRef<"dt">;
export type DescriptionDetailsProps = ComponentPropsWithRef<"dd">;
