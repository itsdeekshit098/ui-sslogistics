"use client";

import { PasswordInput } from "@ui/components/passwordInput";
import React, { useState, useEffect } from "react";
import { PASSWORD_MIN_LENGTH, newPasswordProblem } from "@/lib/passwordRules";
import { callApi, type ApiResult } from "@/lib/callApi";
import { useSavedToast } from "@/hooks/useSavedToast";
import { useLoadData } from "@/hooks/useLoadData";
import { lazyModal } from "@/lib/lazyModal";
import { useAuth } from "@/context/AuthContext";
import { isSuperAdmin } from "@/lib/routePermissions";
import { PageHeader } from "@ui/patterns/pageHeader";
import { ErrorState } from "@ui/patterns/errorState";
import type { SessionAction, SessionUser } from "./sessionsPage.types";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { DevicesModal, SessionActionModal, SessionsDesktop } from "./sessionsDesktop";
import { SessionsPhone } from "./sessionsPhone";
import { Button } from "@ui/components/button";
import { Row6, Stack3, Stack7, StyledKeyRoundIcon, StyledLogOutIcon, StyledShieldCheckIcon, StyledShieldIcon, Text9 } from "./sessionsPage.styled";

// Lazy-loaded: only needed once a user opens it, so it shouldn't bloat the
// initial page chunk that has to load before anything (including the
// skeleton) can paint.
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

type ActionType = SessionAction;

export function SessionsPage() {
  const { user: me, userRole, loading: authLoading } = useAuth();
  const isAdmin = isSuperAdmin(userRole);
  const isMobile = useIsMobile();

  // Pagination state
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  // Wide screens: a name or email, sent once typing pauses.
  const [search, setSearch] = useState("");
  const [searched, setSearched] = useState("");
  const [devicesOf, setDevicesOf] = useState<SessionUser | null>(null);

  const list = useLoadData<{ users: SessionUser[]; total: number; currentSessionId?: string | null }>(
    !authLoading && isAdmin ? `/api/admin/sessions?page=${page}&perPage=${perPage}${searched ? `&search=${encodeURIComponent(searched)}` : ""}` : null,
    { fallbackError: "Failed to load users" },
  );
  const users = list.data?.users ?? [];
  const total = list.data?.total ?? 0;
  const { reload: fetchUsers } = list;
  // Past the last page (users were removed meanwhile): the effect below goes
  // back to page 1, and the skeleton stays up so nothing flashes.
  const pastLastPage = !list.loading && list.data !== undefined && users.length === 0 && page > 1;
  const loading = list.loading || pastLastPage;
  const error =
    !authLoading && !isAdmin ? "You do not have permission to view this page" : list.error;

  // Confirmation modal state
  const [actionTarget, setActionTarget] = useState<SessionUser | null>(null);
  const [actionType, setActionType] = useState<ActionType>("ban");
  const saved = useSavedToast();
  const [actionLoading, setActionLoading] = useState(false);

  // Password reset state
  const [newPassword, setNewPassword] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one step back, only when a page came back empty
    if (pastLastPage) setPage(1);
  }, [pastLastPage]);

  useEffect(() => {
    if (search.trim() === searched) return;
    const timer = setTimeout(() => {
      setSearched(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, searched]);

  const openAction = (user: SessionUser, action: ActionType) => {
    setActionTarget(user);
    setActionType(action);
    setActionError(null);
  };

  const closeAction = () => {
    setActionTarget(null);
    setActionError(null);
    setNewPassword("");
  };

  const handleConfirmAction = async () => {
    if (!actionTarget || actionLoading) return;
    setActionLoading(true);
    setActionError(null);

    const passwordProblem = actionType === "resetPassword" ? newPasswordProblem(newPassword) : null;
    if (passwordProblem) {
      setActionError(passwordProblem);
      setActionLoading(false);
      return;
    }

    let result: ApiResult<unknown>;
    if (actionType === "resetPassword") {
      result = await callApi("/api/admin/sessions", {
        method: "PATCH",
        body: { userId: actionTarget.id, newPassword },
        fallbackError: "Action failed",
      });
    } else if (actionType === "revoke") {
      result = await callApi(`/api/admin/sessions?userId=${actionTarget.id}`, {
        method: "DELETE",
        fallbackError: "Action failed",
      });
    } else {
      result = await callApi("/api/admin/sessions", {
        method: "PUT",
        body: { userId: actionTarget.id, action: actionType },
        fallbackError: "Action failed",
      });
    }
    setActionLoading(false);

    if (!result.ok) {
      setActionError(result.error);
      return;
    }
    saved(actionType === "resetPassword" ? "Password changed" : actionType === "revoke" ? "Signed out everywhere" : actionType === "ban" ? "Sign-in blocked" : "Sign-in allowed");
    fetchUsers();
    closeAction();
  };

  const getModalConfig = () => {
    const name = actionTarget?.displayName || actionTarget?.email || "";
    const identity =
      actionTarget?.displayName && actionTarget.displayName !== actionTarget.email
        ? `${name} (${actionTarget.email})`
        : name;
    switch (actionType) {
      case "ban":
        return {
          title: "Ban User",
          description: `Are you sure you want to ban ${identity}? They will be unable to log in until unbanned.`,
          confirmText: "Ban User",
          icon: <StyledShieldIcon size={24} />,
        };
      case "unban":
        return {
          title: "Unban User",
          description: `Are you sure you want to unban ${identity}? They will regain access to the portal.`,
          confirmText: "Unban User",
          icon: <StyledShieldCheckIcon size={24} />,
        };
      case "revoke":
        return {
          title: "Revoke All Sessions",
          description: `Are you sure you want to force sign out ${identity} from all devices? They will need to log in again.`,
          confirmText: "Revoke Sessions",
          icon: <StyledLogOutIcon size={24} />,
        };
      case "resetPassword":
        return {
          title: "Reset Password",
          description: `Set a new password for ${identity}. They will be signed out from all devices and must log in with the new password.`,
          confirmText: "Reset Password",
          icon: <StyledKeyRoundIcon size={24} />,
        };
    }
  };

  // ── Loading / Error / Auth states ──
  // The heading and column headings are always real; only the data cells wait.
  const busy = authLoading || loading;

  if (!isMobile && (authLoading || isAdmin)) {
    return (
      <>
        <SessionsDesktop
          users={users}
          total={total}
          me={me?.id}
          loading={busy}
          error={error}
          onRetry={fetchUsers}
          search={search}
          onSearch={setSearch}
          onAction={openAction}
          onDevices={setDevicesOf}
          page={page}
          pageSize={perPage}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPerPage(size);
            setPage(1);
          }}
        />
        {devicesOf && (
          <DevicesModal
            user={devicesOf}
            mine={devicesOf.id === me?.id}
            currentSessionId={list.data?.currentSessionId ?? null}
            onClose={() => setDevicesOf(null)}
            onSignOut={() => {
              setDevicesOf(null);
              openAction(devicesOf, "revoke");
            }}
          />
        )}
        {actionTarget && (
          <SessionActionModal
            user={actionTarget}
            action={actionType}
            password={newPassword}
            onPassword={setNewPassword}
            busy={actionLoading}
            error={actionError}
            onConfirm={handleConfirmAction}
            onClose={closeAction}
          />
        )}
      </>
    );
  }

  if (error) {
    return <ErrorState description={error} onRetry={fetchUsers} />;
  }

  if (!authLoading && !isAdmin) {
    return <ErrorState description="You do not have permission to view this page" />;
  }

  const modalConfig = getModalConfig();
  const pagination = total > perPage && (
            <Row6>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={busy || page === 1}
              >
                Previous
              </Button>
              <Text9>
                Page {page} of {Math.ceil(total / perPage)}
              </Text9>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={busy || page >= Math.ceil(total / perPage)}
              >
                Next
              </Button>
            </Row6>
          );


  return (
    <Stack3>
      <PageHeader
        title="Session management"
        description="View all registered users, their active sessions, and manage access."
      />

      <SessionsPhone users={users} loading={busy} onAction={openAction} />
      {pagination}

      {/* ── Confirm modal ── */}
      {modalConfig && (
        <ConfirmModal
          isOpen={!!actionTarget}
          onClose={closeAction}
          onConfirm={handleConfirmAction}
          title={modalConfig.title}
          description={modalConfig.description}
          confirmText={modalConfig.confirmText}
          isLoading={actionLoading}
          error={actionError}
          icon={modalConfig.icon}
        >
          {actionType === "resetPassword" && (
            <Stack7 label="New password" htmlFor="reset-password-input" hint={`Minimum ${PASSWORD_MIN_LENGTH} characters`}>
              {(control) => (
                <PasswordInput {...control}
                  disabled={loading}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    if (e.repeat || actionLoading || newPasswordProblem(newPassword)) return;
                    e.preventDefault();
                    handleConfirmAction();
                  }}
                />
              )}
            </Stack7>
          )}
        </ConfirmModal>
      )}
    </Stack3>
  );
}
