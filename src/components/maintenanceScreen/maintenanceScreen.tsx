"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@ui/components/button";
import { DesktopOnly, FullPageNotice, PhoneOnly } from "@/components/fullPageNotice";
import { SignOutDialog } from "@/components/signOutButton";
import { useAuth } from "@/context/AuthContext";
import { Box2, DesktopCover, Heading2, MaintenanceScreen2, Paragraph2, StyledWrenchIcon } from "./maintenanceScreen.styled";

interface MaintenanceScreenProps {
  message?: string | null;
}

export function MaintenanceScreen({ message }: MaintenanceScreenProps) {
  const { user } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  return (
    <>
      <PhoneOnly>
        <MaintenanceScreen2 data-testid="maintenance-screen">
          <Box2>
            <StyledWrenchIcon size={40} />
          </Box2>
          <Heading2 level={1}>We&apos;ll be right back</Heading2>
          <Paragraph2>{message || "The app is currently undergoing scheduled maintenance. Please check back shortly."}</Paragraph2>
        </MaintenanceScreen2>
      </PhoneOnly>

      <DesktopOnly>
        <DesktopCover>
          <FullPageNotice
            testId="maintenance-page"
            title="We’ll be back soon"
            message={message || "We’re doing planned work. Please check back shortly."}
            note="This page opens by itself when the app is live again."
          >
            {user ? (
              <Button size="lg" variant="outline" onClick={() => setSigningOut(true)}>
                Sign out
              </Button>
            ) : (
              // Admins can still sign in, to switch the app back on.
              <Button size="lg" variant="outline" asChild>
                <Link href="/login">Sign in</Link>
              </Button>
            )}
          </FullPageNotice>
        </DesktopCover>
      </DesktopOnly>
      <SignOutDialog open={signingOut} onOpenChange={setSigningOut} />
    </>
  );
}
