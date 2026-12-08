import type { HTMLAttributes, ReactNode } from "react";

export interface HeroHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** The left of the top row: usually a `HeroBrand`. */
  brand?: ReactNode;
  /** The right of the top row: round buttons (notifications, the account). */
  actions?: ReactNode;
  /** A quiet line above the title ("Tue, 8 Dec · Super admin"). */
  eyebrow?: ReactNode;
  /** The big heading, 26/700 ("Good afternoon, Hansi"). */
  title?: ReactNode;
  /** Under the title: a `SearchLauncher`, say. */
  children?: ReactNode;
  /** Leave room at the foot for a card that rises into the navy (`HeroOverlap`). */
  overlap?: boolean;
  testId?: string;
}

export interface HeroBrandProps extends HTMLAttributes<HTMLDivElement> {
  /** The logo, 40px. */
  mark?: ReactNode;
  name: ReactNode;
  subtitle?: ReactNode;
}
