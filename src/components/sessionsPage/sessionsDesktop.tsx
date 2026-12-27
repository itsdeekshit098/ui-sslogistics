"use client";

import { PASSWORD_MIN_LENGTH } from "@/lib/passwordRules";
import { useState } from "react";
import { DeskPage, FieldStack } from "@/components/desktopParts";
import { Quiet } from "@/components/loansPage/loansDesktop.styled";
import { formatDate } from "@/lib/format";
import { Alert } from "@ui/components/alert";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Modal } from "@ui/components/modal";
import { Pagination } from "@ui/components/pagination";
import { PasswordInput } from "@ui/components/passwordInput";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { KeyRoundIcon, LogOutIcon, SearchIcon, ShieldOffIcon } from "@ui/icons";
import { ConfirmModal } from "@ui/patterns/confirmModal";
import { FormNotice } from "@ui/patterns/formNotice";
import { Paragraph } from "@ui/components/text";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { ListBar, ListCard, ListPager, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { FactList, FactRow } from "@ui/patterns/recordParts";
import { RowEnd, RowMenu } from "@ui/patterns/rowMenu";
import { indiaDate, onPhone, sessionUse, signedInWords, unusedWords } from "./sessionsDesktop.utils";
import { roleLabel } from "./sessionsPhone.utils";
import { MonitorIcon, SmartphoneIcon } from "@ui/icons";
import type { SessionAction, SessionUser } from "./sessionsPage.types";

export interface SessionsDesktopProps {
  users: SessionUser[];
  total: number;
  /** The signed-in person's id: they can't sign themselves out here. */
  me: string | undefined;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  search: string;
  onSearch: (text: string) => void;
  onAction: (user: SessionUser, action: SessionAction) => void;
  onDevices: (user: SessionUser) => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const nameOf = (user: SessionUser) => user.displayName || user.email;

/** Everyone who may sign in, from 768px, and the devices they are signed in on. */
export function SessionsDesktop(p: SessionsDesktopProps) {
  const looking = p.search.trim();
  const [now] = useState(() => Date.now());
  const columns: ColumnDef<SessionUser>[] = [
    {
      key: "person",
      header: "Person",
      width: 340,
      cell: (u) => <TwoLine strong top={nameOf(u)} sub={nameOf(u) === u.email ? undefined : u.email} />,
    },
    {
      key: "role",
      header: "Role",
      width: 125,
      cell: (u) => <Badge variant={u.role === "admin" || u.role === "superadmin" ? "info-subtle" : "neutral-subtle"}>{roleLabel(u.role)}</Badge>,
    },
    { key: "last", header: "Last signed in", width: 155, cell: (u) => signedInWords(u.lastSignInAt, now) },
    {
      key: "devices",
      header: "Signed in on",
      width: 120,
      cell: (u) =>
        u.isBanned ? (
          <Badge variant="destructive-subtle">Blocked</Badge>
        ) : u.sessions.length > 0 ? (
          <NameLink onClick={() => p.onDevices(u)} aria-label={`${u.sessions.length === 1 ? "1 device" : `${u.sessions.length} devices`}, ${nameOf(u)}`}>
            {u.sessions.length === 1 ? "1 device" : `${u.sessions.length} devices`}
          </NameLink>
        ) : (
          <Quiet>Signed out</Quiet>
        ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      width: 160,
      cell: (u) =>
        u.id === p.me ? (
          <Quiet>This is you</Quiet>
        ) : (
          <RowEnd>
            {u.isBanned && (
              <Button variant="outline" onClick={() => p.onAction(u, "unban")} data-testid={`sessions-unblock-${u.id}`}>
                Unblock
              </Button>
            )}
            <RowMenu
              name={nameOf(u)}
              data-testid={`sessions-more-${u.id}`}
              items={[
                u.sessions.length > 0 && { key: "out", label: "Sign out everywhere", icon: <LogOutIcon size={16} />, onSelect: () => p.onAction(u, "revoke") },
                { key: "password", label: "Set a new password", icon: <KeyRoundIcon size={16} />, onSelect: () => p.onAction(u, "resetPassword") },
                !u.isBanned && { key: "block", label: "Block this user", icon: <ShieldOffIcon size={16} />, tone: "danger", onSelect: () => p.onAction(u, "ban") },
              ]}
            />
          </RowEnd>
        ),
    },
  ];
  return (
    <DeskPage>
      <PageHeader title="Sessions" description="Admins can be signed in on 2 devices, everyone else on 1. A new sign-in ends the oldest one." />
      <ListCard>
        <ListBar tools={!p.loading && !p.error && <Quiet>{p.total === 1 ? "1 person" : `${p.total} people`}</Quiet>}>
          <ListSearch>
            <Input
              type="search"
              aria-label="Name or email"
              placeholder="Name or email"
              maxLength={100}
              value={p.search}
              onChange={(e) => p.onSearch(e.target.value)}
              icon={<SearchIcon size={16} />}
              clearable
              clearLabel="Clear search"
              onClear={() => p.onSearch("")}
              data-testid="sessions-search"
            />
          </ListSearch>
        </ListBar>
        {p.error ? (
          <ErrorState title="Sessions did not load" description={p.error} onRetry={p.onRetry} retrying={p.loading} />
        ) : !p.loading && p.users.length === 0 ? (
          <EmptyState
            title={looking ? `No one matches “${looking}”` : "No one can sign in yet"}
            description={looking ? "Check the spelling, or try a part of the name." : "People show here once they have a login."}
            actionLabel={looking ? "Clear search" : undefined}
            onAction={looking ? () => p.onSearch("") : undefined}
          />
        ) : (
          <ListTable caption="People" columns={columns} data={p.users} rowKey={(u) => u.id} loading={p.loading} showActions={false} />
        )}
        <ListPager total={p.total}>
          <Pagination page={p.page} totalCount={p.total} pageSize={p.pageSize} loading={p.loading} onPageChange={p.onPageChange} onPageSizeChange={p.onPageSizeChange} />
        </ListPager>
      </ListCard>
    </DeskPage>
  );
}

/** Every device one person is signed in on. */
export function DevicesModal({ user, mine, currentSessionId, onSignOut, onClose }: { user: SessionUser; mine: boolean; currentSessionId: string | null; onSignOut: () => void; onClose: () => void }) {
  const [now] = useState(() => Date.now());
  const unused = mine ? null : unusedWords(user, now);
  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      width={540}
      title={`Where ${nameOf(user)} is signed in`}
      description={nameOf(user) === user.email ? undefined : user.email}
      secondaryAction={{ label: "Close" }}
      primaryAction={mine ? undefined : { label: "Sign out everywhere", variant: "destructive", onClick: onSignOut }}
    >
      <FieldStack>
        <FactList>
          {user.sessions.map((s) => (
            <FactRow
              key={s.id}
              icon={onPhone(s) ? <SmartphoneIcon size={18} /> : <MonitorIcon size={18} />}
              title={s.device}
              sub={`IP ${s.ip} · ${sessionUse(s.lastActiveAt, now)} · signed in ${formatDate(indiaDate(s.createdAt))}`}
              action={s.id === currentSessionId ? <Badge variant="info-subtle">This device</Badge> : undefined}
            />
          ))}
        </FactList>
        {unused && <Quiet>{unused}</Quiet>}
      </FieldStack>
    </Modal>
  );
}

export interface SessionActionModalProps {
  user: SessionUser;
  action: SessionAction;
  password: string;
  onPassword: (text: string) => void;
  busy: boolean;
  error: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

/** Asks before someone is signed out, blocked, let back in or given a new password. */
export function SessionActionModal({ user, action, password, onPassword, busy, error, onConfirm, onClose }: SessionActionModalProps) {
  const name = nameOf(user);
  if (action === "resetPassword") {
    return (
      <Modal
        open
        onOpenChange={(open) => !open && onClose()}
        width={480}
        busy={busy}
        title={`New password for ${name}`}
        description={name === user.email ? undefined : user.email}
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: "Save password", onClick: onConfirm, loading: busy }}
      >
        <FieldStack>
          <FormField label="New password" required htmlFor="reset-password-input" error={error ?? undefined}>
            {(control) => (
              <PasswordInput
                {...control}
                disabled={busy}
                value={password}
                onChange={(e) => onPassword(e.target.value)}
                placeholder={`At least ${PASSWORD_MIN_LENGTH} characters`}
                autoComplete="new-password"
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || e.repeat || busy) return;
                  e.preventDefault();
                  onConfirm();
                }}
              />
            )}
          </FormField>
          <Alert tone="warning">They are signed out everywhere and must use the new password.</Alert>
        </FieldStack>
      </Modal>
    );
  }
  if (action === "unban") {
    return (
      <Modal
        open
        onOpenChange={(open) => !open && onClose()}
        width={480}
        busy={busy}
        title={`Unblock ${name}?`}
        secondaryAction={{ label: "Keep blocked" }}
        primaryAction={{ label: "Unblock", onClick: onConfirm, loading: busy }}
      >
        <FieldStack>
          <Paragraph>They can sign in again with the same password.</Paragraph>
          <FormNotice error={error} />
        </FieldStack>
      </Modal>
    );
  }
  const words = {
    ban: {
      title: `Block ${name}?`,
      text: "They are signed out now and cannot sign in again until you unblock them. Their records stay.",
      keep: "Do not block",
      confirm: "Block user",
    },
    revoke: {
      title: `Sign out ${name} everywhere?`,
      text: "They are signed out of the website and the app now. They can sign in again with the same password.",
      keep: "Keep signed in",
      confirm: "Sign out",
    },
  }[action];
  return (
    <ConfirmModal
      isOpen
      onClose={onClose}
      onConfirm={onConfirm}
      title={words.title}
      description={words.text}
      confirmText={words.confirm}
      isLoading={busy}
      error={error}
      phone={{ title: words.title, text: words.text, wideText: words.text, confirmText: words.confirm, keepText: words.keep, name }}
    />
  );
}
