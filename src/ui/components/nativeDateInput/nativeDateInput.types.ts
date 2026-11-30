import type { ComponentPropsWithRef } from "react";

export type NativeDateInputProps = {
  /** `date` is `YYYY-MM-DD`, `month` is `YYYY-MM`. */
  type: "date" | "month";
} & Omit<ComponentPropsWithRef<"input">, "type">;
