"use client";

import React, { useState } from "react";
import type { SignOutButtonProps } from "./signOutButton.types";
import { SignOutDialog } from "./signOutDialog";
import { Row, StyledLogOutIcon, Text2 } from "./signOutButton.styled";

const SignOutButton: React.FC<SignOutButtonProps> = ({
  variant = "desktop",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const isDesktop = variant === "desktop";
  const isIcon = variant === "icon";

  return (
    <>
      <Row
        variant="ghost"
        data-testid="sign-out-trigger-btn"
        onClick={() => setIsOpen(true)}
        $isIconInline={Boolean(isIcon)}
        $isDesktopInline={Boolean(!(isIcon) && (isDesktop))}
        $variantDrawerInline={Boolean(!(isIcon) && !(isDesktop) && (variant === "drawer"))}
        $isIcon={Boolean(isIcon)}
        $variantDrawer={Boolean(variant === "drawer")}
      >
        <StyledLogOutIcon
          size={isIcon ? 18 : 16}
        />
        {!isIcon && (
          <Text2 $isDesktop={Boolean(isDesktop)}>
            Sign Out
          </Text2>
        )}
      </Row>

      <SignOutDialog open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
};

export default SignOutButton;
