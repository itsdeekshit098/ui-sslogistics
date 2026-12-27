"use client";

import { useState } from "react";
import { callApi } from "@/lib/callApi";
import { pausePush } from "@/lib/phonePush";
import { Modal, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@ui/components/modal";
import { Spinner } from "@ui/components/spinner";
import { Text } from "@ui/components/text";
import { Row2, StyledBox, StyledButton, StyledModalContent } from "./signOutButton.styled";

/** "Are you sure?" before signing out, and the signing out itself. Whoever opens it keeps the `open` state. */
export function SignOutDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Closing the dialog also clears its error.
  const changeOpen = (next: boolean) => {
    onOpenChange(next);
    if (!next) setError(null);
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

    // Signing out on purpose also stops this phone's alerts.
    await pausePush();

    // Hard navigation instead of refreshSession + SPA push: clearing the
    // user in-place would trip the admin layout's session-expired redirect
    // and show the "signed in on another device" banner after a voluntary
    // sign-out. A full page load resets auth state cleanly.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load on purpose, see above
    window.location.assign("/login");
  };

  return (
    <Modal open={open} onOpenChange={changeOpen} nested disableBackdropClose disableEscapeClose>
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
  );
}
