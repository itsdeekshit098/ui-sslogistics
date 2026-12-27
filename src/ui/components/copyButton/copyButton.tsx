"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "../../icons";
import { Button } from "../button";
import type { ButtonProps } from "../button";

export interface CopyButtonProps extends Omit<ButtonProps, "children" | "onClick" | "icon" | "value"> {
  /** What goes on the clipboard. */
  value: string;
  /** Names the button: "Copy phone number". */
  label: string;
  /** Show the words, not only the icon. */
  showLabel?: boolean;
}

/** Copies a short text and says so for two seconds. */
export function CopyButton({ value, label, showLabel = false, variant = "ghost", size = "sm", ...props }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return; // No clipboard here (an insecure page): the text is still on screen to select.
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button
      variant={variant}
      size={size}
      icon={copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
      hiddenLabel={!showLabel}
      onClick={() => void copy()}
      {...props}
    >
      {copied ? "Copied" : label}
    </Button>
  );
}
