"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { EyeIcon, EyeOffIcon } from "@ui/icons";
import { AnimatePresence } from "framer-motion";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { MotionBox } from "@ui/components/motion";
import { AppLoginLink1, Box2, Box3, Box4, Box5, Box6, Paragraph2, Row, StyledArrowLeftIcon, StyledButton, StyledButton2, StyledForm, StyledInput, StyledSpinner, StyledImage } from "./page.styled";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(() => {
    const reason = searchParams.get("reason");
    if (reason === "idle_timeout") {
      return "You were signed out due to inactivity. Please sign in again.";
    }
    if (reason === "session_expired") {
      return "Your session ended because this account was signed in on another device. Please sign in again.";
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        setError(
          json.error ||
            "Invalid credentials. Please check your email and password.",
        );
        setIsLoading(false);
        return;
      }

      await refreshSession();
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <Row>
      <AppLoginLink1
        data-testid="app-login-link-1"
        href="/"
      >
        <StyledArrowLeftIcon size={16} />
        Back to Home
      </AppLoginLink1>

      <Box2>
        <Box3>
          <StyledImage
            src="/logo/sslogo.png"
            alt="Sri Srinivasa Logo"
            width={280}
            height={50}
            priority
          />
          <Paragraph2>Operations Portal</Paragraph2>
        </Box3>

        {error && (
          <Box4>
            {error}
          </Box4>
        )}

        <StyledForm onSubmit={handleLogin}>
          <Box5>
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
              placeholder="name@example.com"
            />
          </Box5>

          <Box5>
            <Label htmlFor="password">Password</Label>
            <Box6>
              <StyledInput
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                placeholder="••••••••"
              />
              <StyledButton
                type="button"
                variant="ghost"
                disabled={isLoading}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <MotionBox
                    key={showPassword ? "hide" : "show"}
                    initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.5, rotate: 45 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                  >
                    {showPassword ? (
                      <EyeOffIcon size={16} />
                    ) : (
                      <EyeIcon size={16} />
                    )}
                  </MotionBox>
                </AnimatePresence>
              </StyledButton>
            </Box6>
          </Box5>

          <StyledButton2
            type="submit"
            disabled={isLoading}
          >
            {isLoading && <StyledSpinner size="sm" />}
            {isLoading ? "Signing in..." : "Sign in to Operations Portal"}
          </StyledButton2>
        </StyledForm>
      </Box2>
    </Row>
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
