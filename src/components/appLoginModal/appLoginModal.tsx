"use client";

import { useState, type ReactNode } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { callApi, type ApiResult } from "@/lib/callApi";
import { formatDate } from "@/lib/format";
import { Alert } from "@ui/components/alert";
import { Button } from "@ui/components/button";
import { FormCard } from "@ui/components/formCard";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Modal, ModalBody, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@ui/components/modal";
import { Skeleton } from "@ui/components/skeleton";
import { useOptionalToast } from "@ui/components/toast";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { FigureBox } from "@ui/patterns/recordParts";
import { Paragraph } from "@ui/components/text";
import { CheckIcon, CopyIcon, XIcon } from "@ui/icons";
import { ListRow } from "@ui/mobile/listRow";
import type { AppLoginModalProps, DriverLogin } from "./appLoginModal.types";
import { Buttons, Content, Label, Note, Password, Stack, Value } from "./appLoginModal.styled";

type Driver = NonNullable<AppLoginModalProps["driver"]>;
type Answer = { login: DriverLogin | null; password?: string };

const signedIn = (login: DriverLogin) =>
  login.last_sign_in_at ? `Last signed in ${formatDate(login.last_sign_in_at)}` : "Has not signed in yet";

/** What a driver's login opens, in the words of the design's sheet. */
function WhatTheySee({ wide }: { wide: boolean }) {
  if (wide) {
    return (
      <FigureBox
        title="What they will see"
        lines={[
          { label: "Their own attendance", value: "Can look" },
          { label: "Diesel, all vehicles", value: "Can look and add" },
          { label: "Trips, pay, other drivers", value: "Hidden" },
        ]}
      />
    );
  }
  return (
    <FormCard title="What this driver can see">
      <ListRow variant="bare" icon={<CheckIcon size={20} />} tone="success" title="Own attendance" lines={["Read only"]} />
      <ListRow variant="bare" icon={<CheckIcon size={20} />} tone="success" title="Diesel fills" lines={["Add and see, for all vehicles"]} />
      <ListRow variant="bare" icon={<XIcon size={20} />} title="Pay, trips and other drivers" lines={["Hidden"]} />
    </FormCard>
  );
}

function AppLoginForm({
  driver,
  onClose,
  onChanged,
  onSecret,
}: {
  driver: Driver;
  onClose: () => void;
  onChanged: () => void;
  /** A password is on screen that can't be shown again. */
  onSecret: (shown: boolean) => void;
}) {
  const wide = !useIsMobile();
  const { toast } = useOptionalToast();
  const url = `/api/drivers/${driver.id}/login`;
  const { data, loading, error, reload, updateData } = useLoadData<Answer>(url, {
    fallbackError: "Couldn't load this driver's login",
  });
  const login = data?.login ?? null;

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  /** The email already has a driver login: the button now links it. */
  const [canLink, setCanLink] = useState(false);
  const [asking, setAsking] = useState<"password" | "remove" | null>(null);
  const [password, setPassword] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  /** One change at a time; the answer is the login as it now is. */
  const change = async (method: "POST" | "PATCH" | "DELETE", body?: object): Promise<ApiResult<Answer>> => {
    setSaving(true);
    setSaveError(null);
    const result = await callApi<Answer>(url, { method, body, fallbackError: "Couldn't save the login" });
    setSaving(false);
    if (!result.ok) {
      if (result.code !== "LOGIN_EXISTS") setSaveError(result.error);
      return result;
    }
    updateData(() => ({ login: result.data.login }));
    setAsking(null);
    setPassword(result.data.password ?? null);
    onSecret(!!result.data.password);
    onChanged();
    return result;
  };

  const create = async () => {
    if (!email.trim()) {
      setEmailError(wide ? "Enter their email" : "Email is required");
      return;
    }
    const result = await change("POST", { email: email.trim(), ...(canLink ? { link_existing: true } : {}) });
    // A new login needs no toast: its password is on screen, and a toast would cover the warning under it.
    if (result.ok && !result.data.password) toast({ title: "Login linked", tone: "success" });
    else if (!result.ok && result.code === "LOGIN_EXISTS") setCanLink(true);
  };

  const remove = async () => {
    const result = await change("DELETE");
    if (!result.ok) return;
    toast({ title: "Login removed", tone: "success" });
    setEmail("");
    setCanLink(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Email: ${login?.email}\nPassword: ${password}`);
      toast({ title: "Copied", tone: "success" });
    } catch {
      setSaveError("Couldn't copy. Write the password down instead.");
    }
  };

  const problem = saveError && (
    <Alert tone="danger" scrollIntoView>
      {saveError}
    </Alert>
  );

  const stopAsking = () => {
    setAsking(null);
    setSaveError(null);
  };

  let title = wide ? `App login for ${driver.name}` : "App login";
  let description: string | null = wide ? "They can use it to sign in to the app and the website." : driver.name;
  let body: ReactNode;
  let footer: ReactNode = null;

  if (error && !data) {
    body = (
      <Alert tone="danger" action={<Button size="sm" variant="tonal" onClick={reload}>Try again</Button>}>
        {error}
      </Alert>
    );
  } else if (loading && !data) {
    body = <Skeleton width="100%" height="12rem" />;
  } else if (login && password && wide) {
    title = `${login.last_sign_in_at ? "New" : "First"} password for ${driver.name}`;
    description = "Give them this password now. It is shown only once.";
    body = (
      <>
        <FigureBox
          lines={[
            { label: "Email", value: <Value data-testid="app-login-email">{login.email}</Value> },
            { label: login.last_sign_in_at ? "New password" : "First password", value: <Password data-testid="app-login-password">{password}</Password> },
          ]}
        />
        <Button variant="outline" icon={<CopyIcon size={16} />} onClick={copy}>
          Copy both
        </Button>
        <Alert tone="warning">The first time, they must sign in on the website, not the app. It asks them to choose their own password. After that they can use the app.</Alert>
        {problem}
      </>
    );
    footer = <ModalFooter primaryAction={{ label: "Done", onClick: onClose, "data-testid": "app-login-done" }} />;
  } else if (login && wide && asking) {
    title = asking === "password" ? `New password for ${driver.name}?` : `Remove the app login of ${driver.name}?`;
    description = null;
    body = (
      <>
        <Paragraph>
          {asking === "password"
            ? "We make a new password for you to give them. The old one stops working, and they are signed out everywhere."
            : "They are signed out and can no longer sign in. Their attendance, pay and trips stay. You can make a new login later."}
        </Paragraph>
        {problem}
      </>
    );
    footer = (
      <ModalFooter
        secondaryAction={{ label: asking === "password" ? "Keep the old one" : "Keep login", closes: false, onClick: stopAsking }}
        primaryAction={
          asking === "password"
            ? { label: "Make new password", onClick: () => void change("PATCH"), loading: saving, "data-testid": "app-login-confirm" }
            : { label: "Remove login", variant: "destructive", onClick: () => void remove(), loading: saving, "data-testid": "app-login-confirm" }
        }
      />
    );
  } else if (login && wide) {
    body = (
      <>
        <FigureBox
          lines={[
            { label: "Email", value: <Value data-testid="app-login-email">{login.email}</Value> },
            { label: "Last signed in", value: login.last_sign_in_at ? formatDate(login.last_sign_in_at) : "Not yet" },
            { label: "Password", value: login.first_password ? "Still the first one" : "Their own" },
          ]}
        />
        {login.blocked && <Alert tone="warning">This login is turned off, so {driver.name} can’t sign in.</Alert>}
        <WhatTheySee wide={wide} />
        <Buttons>
          <Button variant="outline" onClick={() => setAsking("remove")} data-testid="app-login-remove">
            Remove login
          </Button>
          <Button variant="outline" onClick={() => setAsking("password")} data-testid="app-login-new-password">
            New password
          </Button>
        </Buttons>
      </>
    );
    footer = <ModalFooter primaryAction={{ label: "Done", onClick: onClose }} />;
  } else if (login && password) {
    body = (
      <>
        <FormCard>
          <Label>Email</Label>
          <Value>{login.email}</Value>
          <Label>First password</Label>
          <Password data-testid="app-login-password">{password}</Password>
          <Button variant="tonal" onClick={copy}>
            Copy both
          </Button>
        </FormCard>
        <Note tone="warning">
          This password is shown only now. Give it to {driver.name}, who must choose their own when they first sign in.
        </Note>
        {problem}
      </>
    );
    footer = <ModalFooter primaryAction={{ label: "Done", onClick: onClose, "data-testid": "app-login-done" }} />;
  } else if (login) {
    body = (
      <>
        <FormCard>
          <Label>Email</Label>
          <Value data-testid="app-login-email">{login.email}</Value>
          <Label>{[signedIn(login), login.first_password ? "still on the first password" : null].filter(Boolean).join(" · ")}</Label>
          {!asking && (
            <Buttons>
              <Button variant="tonal" onClick={() => setAsking("password")} data-testid="app-login-new-password">
                New password
              </Button>
              <Button variant="outline" onClick={() => setAsking("remove")} data-testid="app-login-remove">
                Remove login
              </Button>
            </Buttons>
          )}
        </FormCard>
        {login.blocked && <Alert tone="warning">This login is turned off, so {driver.name} can’t sign in.</Alert>}
        {asking === "password" && (
          <Alert tone="warning">
            The old password stops working and {driver.name} is signed out. You will see a new one, once.
          </Alert>
        )}
        {asking === "remove" && (
          <Alert tone="warning">
            {driver.name} is signed out and can’t sign in again. Their attendance and fills stay as they are.
          </Alert>
        )}
        {problem}
        {!asking && <WhatTheySee wide={wide} />}
      </>
    );
    footer = asking && (
      <ModalFooter
        secondaryAction={{ label: "Go back", closes: false, onClick: stopAsking }}
        primaryAction={
          asking === "password"
            ? { label: "Make new password", onClick: () => void change("PATCH"), loading: saving, "data-testid": "app-login-confirm" }
            : { label: "Remove login", variant: "destructive", onClick: () => void remove(), loading: saving, "data-testid": "app-login-confirm" }
        }
      />
    );
  } else if (!driver.is_active) {
    body = <Alert tone="info">{driver.name} is marked not active. Mark them active before giving them a login.</Alert>;
  } else {
    body = (
      <>
        <FormCard>
          <FormField label="Email" required htmlFor="app-login-email-input" error={emailError}>
            {(control) => (
              <Input
                {...control}
                type="email"
                inputMode="email"
                autoComplete="off"
                autoCapitalize="none"
                maxLength={254}
                placeholder="name@example.com"
                disabled={saving}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError("");
                  setSaveError(null);
                  setCanLink(false);
                }}
              />
            )}
          </FormField>
          <Label>No email is sent. You will see a first password to give them.</Label>
        </FormCard>
        {canLink && (
          <Note tone="warning" scrollIntoView>
            {email.trim()} is already a driver login. If it is {driver.name}’s, link it. Their password stays the same.
          </Note>
        )}
        {problem}
        <WhatTheySee wide={wide} />
      </>
    );
    footer = (
      <ModalFooter
        secondaryAction={wide ? { label: "Cancel" } : undefined}
        primaryAction={{
          label: canLink ? "Link this login" : "Create login",
          onClick: () => void create(),
          loading: saving,
          "data-testid": "app-login-create",
        }}
      />
    );
  }

  return (
    <>
      <ModalHeader>
        <ModalTitle>{title}</ModalTitle>
        {description && <ModalDescription>{description}</ModalDescription>}
      </ModalHeader>
      <ModalBody>
        <Stack>{body}</Stack>
      </ModalBody>
      {footer}
    </>
  );
}

/**
 * A driver's app login (decision 0040, design boards "Driver actions" and
 * "Driver access"): make or link one, make a new password, remove it. While a
 * password is on screen a stray tap outside doesn't close the dialog, since it
 * can't be shown again.
 */
export default function AppLoginModal({ driver, onClose, onChanged }: AppLoginModalProps) {
  const [secret, setSecret] = useState(false);
  const close = () => {
    setSecret(false);
    onClose();
  };
  return (
    <Modal
      open={driver !== null}
      onOpenChange={(open) => !open && close()}
      disableBackdropClose={secret}
      disableEscapeClose={secret}
    >
      <Content>
        {driver && <AppLoginForm key={driver.id} driver={driver} onClose={close} onChanged={onChanged} onSecret={setSecret} />}
      </Content>
    </Modal>
  );
}
