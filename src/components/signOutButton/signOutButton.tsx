"use client";

import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import { Spinner } from "@ui/components/spinner";

import { Modal, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";

import type { SignOutButtonProps } from "./signOutButton.types";
import { Text } from "@ui/components/text";
import { StyledLogOutIcon, Text2, Row, StyledBox, StyledModalContent, Row2, StyledButton } from "./signOutButton.styled";

const SignOutButton: React.FC<SignOutButtonProps> = ({
  variant = "desktop",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Closing the dialog also clears its error.
  const changeOpen = (open: boolean) => {
    setIsOpen(open);
    if (!open) setError(null);
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setError(null);
    const result = await callApi("/api/auth/signout", { method: "POST", fallbackError: "Sign out failed" });
    if (!result.ok) {
      setError(result.error);
      setIsSigningOut(false);
      // Keep the modal open so the user can see the error
      return;
    }

    // Hard navigation instead of refreshSession + SPA push: clearing the
    // user in-place would trip the admin layout's session-expired redirect
    // and show the "signed in on another device" banner after a voluntary
    // sign-out. A full page load resets auth state cleanly.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load on purpose, see above
    window.location.assign("/login");
  };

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

      <Modal open={isOpen} onOpenChange={changeOpen} nested disableBackdropClose disableEscapeClose>
        <StyledModalContent>
          <ModalHeader>
            <ModalTitle>Sign Out</ModalTitle>
            <ModalDescription>
              Are you sure you want to sign out? You will need to log back in to
              access the Operations Portal.
            </ModalDescription>
          </ModalHeader>

          {error && <StyledBox>{error}</StyledBox>}

          <ModalFooter>
            <StyledButton
              variant="outline"
              data-testid="sign-out-cancel-btn"
              onClick={() => changeOpen(false)}
              disabled={isSigningOut}
              $isSigningOut={Boolean(isSigningOut)}
            >
              Cancel
            </StyledButton>
            <Row2
              variant="destructive"
              data-testid="sign-out-confirm-btn"
              onClick={handleSignOut}
              disabled={isSigningOut}
              $isSigningOut={Boolean(isSigningOut)}
            >
              {isSigningOut ? (
                <>
                  <Spinner size="sm" />
                  <Text>Signing out</Text>
                </>
              ) : (
                "Sign Out"
              )}
            </Row2>
          </ModalFooter>
        </StyledModalContent>
      </Modal>
    </>
  );
};

export default SignOutButton;
