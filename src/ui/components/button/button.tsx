"use client";

import { forwardRef, type AnchorHTMLAttributes, type MouseEventHandler } from "react";
import { Spinner } from "../spinner";
import { HiddenLabel, IconSlot, StyledButton, StyledLinkButton, StyledSlot } from "./button.styles";
import type { ButtonProps } from "./button.types";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "default",
    size = "default",
    asChild = false,
    loading = false,
    icon,
    trailingIcon,
    hiddenLabel = false,
    fullWidth = false,
    justify = "center",
    disabled,
    href,
    target,
    rel,
    download,
    children,
    ...props
  },
  ref,
) {
  const hasIcon = icon != null || trailingIcon != null;
  const styleProps = {
    $variant: variant,
    $size: size,
    $iconOnly: hiddenLabel && !asChild,
    $withIcon: hasIcon && !asChild,
    $fullWidth: fullWidth,
    $justify: justify,
    "data-ui": "button",
    "data-variant": variant ?? "default",
  };

  if (asChild) {
    // `ref` is typed for a button; the slot hands it to whichever element it renders.
    return (
      <StyledSlot {...styleProps} {...props} ref={ref as never}>
        {children}
      </StyledSlot>
    );
  }

  // While loading, the spinner stands in for an icon rather than pushing the label along.
  const spinner = <Spinner size="sm" />;
  const leading = loading && (icon != null || trailingIcon == null) ? spinner : icon;
  const trailing = loading && icon == null && trailingIcon != null ? spinner : trailingIcon;

  const content = (
    <>
      {leading != null && leading !== false && (hasIcon ? <IconSlot aria-hidden>{leading}</IconSlot> : leading)}
      {hiddenLabel ? <HiddenLabel>{children}</HiddenLabel> : children}
      {trailing != null && <IconSlot aria-hidden>{trailing}</IconSlot>}
    </>
  );

  if (href !== undefined) {
    const off = disabled || loading;
    // `type` means nothing on a link.
    const { type, onClick, ...linkProps } = props;
    void type;
    return (
      <StyledLinkButton
        {...styleProps}
        {...(linkProps as AnchorHTMLAttributes<HTMLAnchorElement>)}
        {...(off
          ? { role: "link", "aria-disabled": true }
          : {
              href,
              target,
              rel: rel ?? (target === "_blank" ? "noopener noreferrer" : undefined),
              download,
              onClick: onClick as unknown as MouseEventHandler<HTMLAnchorElement>,
            })}
        aria-busy={loading || undefined}
        ref={ref as never}
      >
        {content}
      </StyledLinkButton>
    );
  }

  return (
    <StyledButton {...styleProps} {...props} disabled={disabled || loading} aria-busy={loading || undefined} ref={ref}>
      {content}
    </StyledButton>
  );
});
