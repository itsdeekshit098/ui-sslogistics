"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { AlertTriangleIcon } from "@ui/icons";
import { Box2, Box3, Box4, Heading2, Paragraph2, Row, Row2, StyledButton, StyledButton2, Text2 } from "./page.styled";

function UnauthorizedContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(searchParams.get("email"));
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    // If no email in URL, fetch it from session
    if (!email) {
      fetch("/api/auth/session")
        .then((res) => res.json())
        .then((json) => {
          if (json.success && json.data?.email) setEmail(json.data.email);
        })
        .catch(() => {
          // Silently ignore — user may not be authenticated
        });
    }
  }, [email]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await fetch("/api/auth/signout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const handleGoHome = () => {
    router.push("/");
  };

  return (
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
  );
}

export default function UnauthorizedPage() {
  return (
    <Row2>
      <Suspense fallback={<Box4>Checking authorization...</Box4>}>
        <UnauthorizedContent />
      </Suspense>
    </Row2>
  );
}
