import type { HTMLAttributes, ReactNode } from "react";

export interface SectionCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** The section's heading, 17/600. */
  title?: ReactNode;
  /** Beside the heading: a count, or a status such as "Up to date". */
  meta?: ReactNode;
  /** At the right of the heading: a link or a small button ("See all", "Loans"). */
  action?: ReactNode;
  /**
   * `inset` (default): heading and content inside one white card with 16px padding (Home's "Today", a form section).
   * `list`: heading above, and a white card of rows that run edge to edge (a card of `ListRow`s).
   * `raised`: like `inset`, with a shadow and larger corners, for a card that rises over a navy hero.
   */
  variant?: "inset" | "list" | "raised";
  /** `section` 17/600 (default); `group` a quieter 13/600 grey heading inside a card ("Operations"). */
  titleSize?: "section" | "group";
  /** Heading level for the title. Defaults to 2. */
  headingLevel?: 2 | 3 | 4;
  /** Under the content, inside the card: a full-width button or a note. */
  footer?: ReactNode;
  children?: ReactNode;
  testId?: string;
}
