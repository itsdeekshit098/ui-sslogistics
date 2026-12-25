"use client";

import { useState, type FormEvent } from "react";
import { callApi } from "@/lib/callApi";
import { newPasswordProblem, PASSWORD_MIN_LENGTH } from "@/lib/passwordRules";
import { Button } from "@ui/components/button";
import { FormField } from "@ui/components/formField";
import { PasswordInput } from "@ui/components/passwordInput";
import { Box2, Box3, Box4, Paragraph2, Row, StyledButton2, StyledForm, StyledImage, StyledSpinner } from "../login/page.styled";
import { PageTitle, SignOutRow } from "./page.styled";

/** A full load, so the server and the page both start again with the new session. */
const leaveFor = (path: string) => window.location.assign(path);

/**
 * Someone signed in with a first password an admin gave them chooses their
 * own here; the middleware keeps them on this page until they have.
 */
export default function ChangePasswordPage() {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [errors, setErrors] = useState<{ password?: string; again?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const problem = newPasswordProblem(password);
    if (problem) return setErrors({ password: problem });
    if (again !== password) return setErrors({ again: "The two passwords are not the same" });
    setErrors({});
    setError(null);
    setBusy(true);
    const result = await callApi("/api/auth/change-password", {
      method: "POST",
      body: { password },
      fallbackError: "Your password couldn't be saved. Please try again.",
    });
    if (result.ok) return leaveFor("/admin");
    if (result.status === 401) return leaveFor("/login?reason=session_expired");
    setError(result.error);
    setBusy(false);
  };

  const signOut = async () => {
    setBusy(true);
    const result = await callApi("/api/auth/signout", { method: "POST", fallbackError: "Sign out failed" });
    if (result.ok) return leaveFor("/login");
    setError(result.error);
    setBusy(false);
  };

  return (
    <Row>
      <Box2>
        <Box3>
          <StyledImage src="/logo/sslogo.png" alt="Sri Srinivasa Logo" width={280} height={50} priority />
          <PageTitle level={1}>Choose your password</PageTitle>
          <Paragraph2>The one you were given works only this once. Pick one that only you know.</Paragraph2>
        </Box3>

        {error && <Box4 role="alert">{error}</Box4>}

        <StyledForm onSubmit={save} noValidate>
          <FormField label="New password" htmlFor="new-password" hint={`At least ${PASSWORD_MIN_LENGTH} characters`} error={errors.password}>
            {(control) => (
              <PasswordInput
                {...control}
                autoComplete="new-password"
                value={password}
                disabled={busy}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors({});
                }}
              />
            )}
          </FormField>
          <FormField label="Type it again" htmlFor="new-password-again" error={errors.again}>
            {(control) => (
              <PasswordInput
                {...control}
                autoComplete="new-password"
                value={again}
                disabled={busy}
                onChange={(e) => {
                  setAgain(e.target.value);
                  setErrors({});
                }}
              />
            )}
          </FormField>
          <StyledButton2 type="submit" disabled={busy}>
            {busy && <StyledSpinner size="sm" />}
            {busy ? "Saving…" : "Save password"}
          </StyledButton2>
        </StyledForm>
        <SignOutRow>
          <Button variant="ghost" disabled={busy} onClick={signOut}>
            Sign out
          </Button>
        </SignOutRow>
      </Box2>
    </Row>
  );
}
