"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { callApi } from "@/lib/callApi";
import { AlertTriangleIcon } from "@ui/icons";
import { Button } from "@ui/components/button";
import { DesktopOnly, FullPageNotice, PhoneOnly } from "@/components/fullPageNotice";
import { Box2, Box3, Box4, Heading2, Paragraph2, Row, Row2, StyledButton, StyledButton2, Text2 } from "./page.styled";

function UnauthorizedContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(searchParams.get("email"));
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    // If no email in URL, fetch it from session
    if (!email) {
      // A failure is ignored: the user may not be signed in.
      void callApi<{ email?: string } | null>("/api/auth/session").then((result) => {
        if (result.ok && result.data?.email) setEmail(result.data.email);
      });
    }
  }, [email]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await callApi("/api/auth/signout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const handleGoHome = () => {
    router.push("/");
  };

  return (
    <>
    <DesktopOnly>
      <FullPageNotice
        title="You can’t open this app"
        message={
          <>
            The account <Text2>{email || "you’re using"}</Text2> has no access here. Ask an admin to give it a role.
          </>
        }
        testId="no-role"
      >
        <Button size="lg" onClick={handleSignOut} disabled={isSigningOut}>
          {isSigningOut ? "Signing out…" : "Sign out"}
        </Button>
        <Button size="lg" variant="outline" onClick={handleGoHome}>
          Go to the website
        </Button>
      </FullPageNotice>
    </DesktopOnly>
    <PhoneOnly>
    <Row2>
    <Box2>
      <Row>
        <AlertTriangleIcon size={32} />
      </Row>

      <Heading2 level={1}>Access Denied</Heading2>
      <Paragraph2>
        The account <Text2>{email || "you're using"}</Text2> does not have administration privileges to access the Operations Portal.
      </Paragraph2>

      <Box3>
        <StyledButton
          onClick={handleSignOut}
          disabled={isSigningOut}
        >
          {isSigningOut ? "Signing out..." : "Sign out"}
        </StyledButton>

        <StyledButton2
          variant="outline"
          onClick={handleGoHome}
        >
          Return to Home
        </StyledButton2>
      </Box3>
    </Box2>
    </Row2>
    </PhoneOnly>
    </>
  );
}

export default function UnauthorizedPage() {
  return (
    <Suspense
      fallback={
        <Row2>
          <Box4>Checking authorization...</Box4>
        </Row2>
      }
    >
      <UnauthorizedContent />
    </Suspense>
  );
}
