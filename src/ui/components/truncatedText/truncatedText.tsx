"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Tooltip } from "../tooltip";
import { Text, Wrap } from "./truncatedText.styles";
import type { TruncatedTextProps } from "./truncatedText.types";

/**
 * One line of text that ends in "…" when it does not fit its space, with the
 * whole text in a tooltip. Text that fits gets no tooltip.
 */
export function TruncatedText({ text, maxWidth }: TruncatedTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [isCutOff, setIsCutOff] = useState(false);

  // Measured ahead of the hover (the tooltip needs its content by then), and again when the space changes.
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setIsCutOff(element.scrollWidth > element.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text]);

  return (
    <Wrap $maxWidth={maxWidth}>
      <Tooltip content={isCutOff ? text : null}>
        <Text ref={ref}>{text}</Text>
      </Tooltip>
    </Wrap>
  );
}
