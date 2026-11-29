"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../../icons";
import { Button } from "../../components/button";
import { Root } from "./periodStepper.styles";

export interface PeriodStepperProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** What is showing now: a month, a day, or your own picker. */
  children: ReactNode;
  onPrevious: () => void;
  onNext: () => void;
  /** The buttons' names, e.g. "Previous month". */
  previousLabel?: string;
  nextLabel?: string;
  previousDisabled?: boolean;
  nextDisabled?: boolean;
  /** Both buttons, e.g. while saving. */
  disabled?: boolean;
}

/** Back one, the current period, on one. */
export function PeriodStepper({
  children,
  onPrevious,
  onNext,
  previousLabel = "Previous",
  nextLabel = "Next",
  previousDisabled,
  nextDisabled,
  disabled,
  ...props
}: PeriodStepperProps) {
  return (
    <Root data-ui="period-stepper" {...props}>
      <Button
        data-ui-step="previous"
        variant="outline"
        size="sm"
        onClick={onPrevious}
        disabled={disabled || previousDisabled}
        hiddenLabel
        icon={<ChevronLeftIcon size={16} />}
      >
        {previousLabel}
      </Button>
      {/* No wrapper, so a screen can size and shrink its content as a flex item. */}
      {children}
      <Button
        data-ui-step="next"
        variant="outline"
        size="sm"
        onClick={onNext}
        disabled={disabled || nextDisabled}
        hiddenLabel
        icon={<ChevronRightIcon size={16} />}
      >
        {nextLabel}
      </Button>
    </Root>
  );
}
