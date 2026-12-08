"use client";

import { useState } from "react";
import { DataTable, type RowAction } from "@ui/patterns/dataTable";
import { StatCard } from "@ui/patterns/statCard";
import { KeyRoundIcon, LockIcon, LogOutIcon, MonitorIcon, SearchIcon, ShieldCheckIcon, ShieldOffIcon, SmartphoneIcon } from "@ui/icons";
import { Hint, Tiles } from "@/components/phoneDetail";
import { ListRow } from "@ui/mobile/listRow";
import type { SessionUser } from "./sessionsPage.types";
import { onPhoneOnly, sessionLine } from "./sessionsPhone.utils";
import { Search, Stack } from "./sessionsPhone.styled";

type Action = "ban" | "unban" | "revoke" | "resetPassword";

export interface SessionsPhoneProps {
  users: SessionUser[];
  loading: boolean;
  onAction: (user: SessionUser, action: Action) => void;
}

/**
 * Sessions on a phone: who is signed in and who is banned, then one row per
 * person. Tapping a person opens what can be done to them.
 */
export function SessionsPhone({ users, loading, onAction }: SessionsPhoneProps) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q
    ? users.filter((u) => `${u.displayName} ${u.email}`.toLowerCase().includes(q))
    : users;
  // When the list was opened: "active now" and "12 min ago" count from here.
  const [now] = useState(() => Date.now());

  const actions: RowAction<SessionUser>[] = [
    { key: "password", label: "Reset password", icon: <KeyRoundIcon size={16} />, onClick: (u) => onAction(u, "resetPassword") },
    {
      key: "revoke",
      label: "Sign out of all devices",
      icon: <LogOutIcon size={16} />,
      hidden: (u) => u.sessions.length === 0,
      onClick: (u) => onAction(u, "revoke"),
    },
    { key: "unban", label: "Unban", icon: <ShieldCheckIcon size={16} />, hidden: (u) => !u.isBanned, onClick: (u) => onAction(u, "unban") },
    {
      key: "ban",
      label: "Ban",
      icon: <ShieldOffIcon size={16} />,
      variant: "danger",
      hidden: (u) => u.isBanned,
      onClick: (u) => onAction(u, "ban"),
    },
  ];

  return (
    <Stack>
      <Tiles>
        <StatCard
          title="Signed in now"
          loading={loading}
          value={users.filter((u) => !u.isBanned && u.sessions.length > 0).length}
          icon={<LockIcon size={18} />}
        />
        <StatCard
          title="Banned"
          loading={loading}
          value={users.filter((u) => u.isBanned).length}
          icon={<ShieldOffIcon size={18} />}
        />
      </Tiles>
      <Search
        placeholder="Search name or email"
        aria-label="Search name or email"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        icon={<SearchIcon size={16} />}
        clearable
        clearLabel="Clear search"
        onClear={() => setQuery("")}
      />
      <DataTable<SessionUser>
        columns={[{ key: "name", header: "Person", cell: (u) => u.displayName || u.email }]}
        data={shown}
        rowKey={(u) => u.id}
        loading={loading}
        emptyMessage={q ? `No one matches “${query.trim()}”` : "No users found"}
        rowActions={actions}
        mobileCard={(u) => (
          <ListRow
            variant="bare"
            testId={`session-user-${u.id}`}
            icon={onPhoneOnly(u) ? <SmartphoneIcon size={20} /> : <MonitorIcon size={20} />}
            tone={u.isBanned ? "danger" : u.sessions.length > 0 ? "primary" : "neutral"}
            title={u.displayName || u.email}
            lines={[sessionLine(u, now)]}
            badge={
              u.isBanned
                ? { label: "Banned", variant: "destructive-subtle" }
                : u.sessions.length > 0
                  ? { label: "Signed in", variant: "success-subtle" }
                  : { label: "Signed out", variant: "secondary" }
            }
          />
        )}
      />
      <Hint>Tap a person to sign them out, ban them, or reset their password.</Hint>
    </Stack>
  );
}
