import type { ComponentIcon } from "@ui/icons";

/** A search asked for from the top bar: the list it opens and the words. */
export interface HeaderSearch {
  path: string;
  query: string;
  /** Goes up with each search, so asking the same thing twice still counts. */
  n: number;
}

/** One line of the Add pop-up. */
export interface AddItem {
  id: string;
  label: string;
  hint: string;
  href: string;
  icon: ComponentIcon;
}
