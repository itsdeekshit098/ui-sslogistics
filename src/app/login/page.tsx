"use client";

import { FormField } from "@ui/components/formField";
import { PasswordInput } from "@ui/components/passwordInput";
import { Suspense, useState } from "react";
import { callApi, NO_CONNECTION } from "@/lib/callApi";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { EyeIcon, EyeOffIcon } from "@ui/icons";
import { AnimatePresence } from "framer-motion";
import { Input } from "@ui/components/input";
import { MotionBox } from "@ui/components/motion";
import { Alert } from "@ui/components/alert";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { DesktopWords, PhoneWords } from "@/components/fullPageNotice";
import { safeReturnPath } from "@/lib/returnPath";
import { canRoleAccessPage, isValidRole } from "@/lib/routePermissions";
import { BrandHalf, BrandLine, BrandLogo, BrandNote, DesktopMessage, DesktopTitle, ForgotLine, ForgotNote, FormHalf, HomeLink, LoginBox, LoginForm2, LoginPage as Page, Paragraph2, PhoneBrand, PhoneMessage, Star, StyledArrowLeftIcon, StyledImage, StyledSpinner, SubmitButton } from "./page.styled";

/** Why someone is back at sign-in, in the words desktop uses under "You were signed out". */
const SIGNED_OUT: Record<string, string> = {
  idle_timeout: "Nobody used this screen for 15 minutes.",
  session_expired: "Your session ended. This account may have been signed in on another device.",
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession } = useAuth();
  const isMobile = useIsMobile();
  const returnTo = safeReturnPath(searchParams.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(() => {
    const reason = searchParams.get("reason");
    if (reason === "idle_timeout") {
      return "You were signed out due to inactivity. Please sign in again.";
    }
    if (reason === "session_expired") {
      return "Your session ended, perhaps because this account was signed in on another device. Please sign in again.";
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(false);
  // Until the first try, desktop says why they are here; after it, what went wrong.
  const [tried, setTried] = useState(false);
  const signedOut = tried ? undefined : SIGNED_OUT[searchParams.get("reason") ?? ""];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setTried(true);

    const result = await callApi("/api/auth/login", {
      method: "POST",
      body: { email, password },
      fallbackError: "Invalid credentials. Please check your email and password.",
    });
    if (!result.ok) {
      // Signing in twice does no harm, so never "this may already be saved".
      setError(result.status === null ? NO_CONNECTION : result.error);
      setIsLoading(false);
      return;
    }

    // Desktop goes back to the page they were on, if this person may open it.
    let landing = "/admin";
    if (returnTo && !isMobile) {
      const session = await callApi<{ role?: string } | null>("/api/auth/session");
      const role = session.ok ? session.data?.role : null;
      if (isValidRole(role) && canRoleAccessPage(returnTo.split("?")[0], role)) landing = returnTo;
    }
    await refreshSession();
    router.push(landing);
    router.refresh();
  };

  return (
    <Page>
      <BrandHalf>
        <BrandLogo src="/logo/sslogo.png" alt="Sri Srinivasa" width={230} height={48} priority />
        <BrandLine>Trips, vehicles, drivers and money in one place.</BrandLine>
        <BrandNote>For staff of SS Logistics</BrandNote>
      </BrandHalf>
      <HomeLink
        data-testid="app-login-link-1"
        href="/"
      >
        <StyledArrowLeftIcon size={16} />
        Back to Home
      </HomeLink>

      <FormHalf>
      <LoginBox>
        <PhoneBrand>
          <StyledImage
            src="/logo/sslogo.png"
            alt="Sri Srinivasa Logo"
            width={280}
            height={50}
            priority
          />
          <Paragraph2 as="h1">Operations Portal</Paragraph2>
        </PhoneBrand>
        <DesktopTitle level={1}>Sign in</DesktopTitle>

        {error && <PhoneMessage>{error}</PhoneMessage>}
        {(signedOut || error) && (
          <DesktopMessage>
            {signedOut ? (
              <Alert tone="warning" title="You were signed out">
                {signedOut} {returnTo ? "Sign in and you come back to the page you were on." : "Please sign in again."}
              </Alert>
            ) : (
              <Alert tone="danger">{error}</Alert>
            )}
          </DesktopMessage>
        )}

        <LoginForm2 onSubmit={handleLogin}>
          <FormField
            label={
              <>
                <PhoneWords>Email address</PhoneWords>
                <DesktopWords>Email</DesktopWords>
                <Star aria-hidden="true"> *</Star>
              </>
            }
            htmlFor="email"
          >
            {(control) => (
              <Input {...control}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
                placeholder="name@example.com"
              />
            )}
          </FormField>

          <FormField
            label={
              <>
                Password
                <Star aria-hidden="true"> *</Star>
              </>
            }
            htmlFor="password"
          >
            {(control) => (
              <PasswordInput {...control}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                placeholder="Your password"
                renderToggleIcon={(shown) => (
                  <AnimatePresence mode="wait" initial={false}>
                    <MotionBox
                      key={shown ? "hide" : "show"}
                      initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.5, rotate: 45 }}
                      transition={{ duration: 0.15, ease: "easeOut" }}
                    >
                      {shown ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                    </MotionBox>
                  </AnimatePresence>
                )}
              />
            )}
          </FormField>

          <SubmitButton
            type="submit"
            disabled={isLoading}
          >
            {isLoading && <StyledSpinner size="sm" />}
            {isLoading ? (
              "Signing in..."
            ) : (
              <>
                <PhoneWords>Sign in to Operations Portal</PhoneWords>
                <DesktopWords>Sign in</DesktopWords>
              </>
            )}
          </SubmitButton>
        </LoginForm2>
        <ForgotNote>Forgot your password? Ask an admin to reset it.</ForgotNote>
        <ForgotLine>Forgot your password? Ask an admin to set a new one.</ForgotLine>
      </LoginBox>
      </FormHalf>
    </Page>
  );
}

export default function LoginPage() {
  // useSearchParams requires a Suspense boundary in the app router
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
