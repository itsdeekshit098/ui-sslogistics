"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ShieldOffIcon, ShieldCheckIcon, ChevronDownIcon, ChevronRightIcon, LogOutIcon, KeyRoundIcon, EyeIcon, EyeOffIcon } from "@ui/icons";
import dynamic from "next/dynamic";
import { useAuth } from "@/context/AuthContext";
import { isSuperAdmin } from "@/lib/routePermissions";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import type { SessionUser } from "./sessionsPage.types";
import { Button } from "@ui/components/button";
import { Label } from "@ui/components/label";
import { Badge, type BadgeVariant } from "@ui/components/badge";
import { StatusDot } from "@ui/components/statusDot";
import { PlainTableBody, PlainTableHead } from "@ui/components/plainTable";
import { Box2, Box3, Box4, Heading2, Paragraph2, Row, Row2, Row3, Row4, Row5, Row6, Stack, Stack2, Stack3, Stack4, Stack5, Stack6, Stack7, StyledButton, StyledButton2, StyledButton3, StyledButton4, StyledInput, StyledKeyRoundIcon, StyledLogOutIcon, StyledMonitorIcon, StyledPlainTable, StyledPlainTableCell, StyledPlainTableCell2, StyledPlainTableCell3, StyledPlainTableHeaderCell, StyledPlainTableHeaderCell2, StyledPlainTableRow, StyledPlainTableRow2, StyledPlainTableRow3, StyledShieldCheckIcon, StyledShieldIcon, Text10, Text2, Text3, Text4, Text5, Text6, Text7, Text8, Text9 } from "./sessionsPage.styled";

// Lazy-loaded: only needed once a user opens it, so it shouldn't bloat the
// initial page chunk that has to load before anything (including the
// skeleton) can paint.
const ConfirmModal = dynamic(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal), { ssr: false });

/** Format a date string to a short, readable form. */
function formatDate(dateStr: string | null): string {
  if (!dateStr) return "Never";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "Invalid";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/** The badge variant for a role: the admin roles stand out, the rest stay quiet. */
function getRoleBadgeVariant(role: string | null): BadgeVariant {
  switch (role) {
    case "admin":
    case "superadmin":
      return "info-subtle";
    case "staff":
      return "secondary";
    default:
      return "outline";
  }
}

type ActionType = "ban" | "unban" | "revoke" | "resetPassword";

export function SessionsPage() {
  const { userRole, loading: authLoading } = useAuth();
  const isAdmin = isSuperAdmin(userRole);

  const [users, setUsers] = useState<SessionUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination state
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const perPage = 20;

  // Expanded user rows (to show sessions)
  const [expandedUsers, setExpandedUsers] = useState<Set<string>>(new Set());

  // Confirmation modal state
  const [actionTarget, setActionTarget] = useState<SessionUser | null>(null);
  const [actionType, setActionType] = useState<ActionType>("ban");
  const [actionLoading, setActionLoading] = useState(false);

  // Password reset state
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    let shouldClearLoading = true;
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/admin/sessions?page=${page}&perPage=${perPage}`);
      const json = await res.json();

      if (!res.ok || !json.success) {
        setError(json.error || "Failed to load users");
        return;
      }

      const fetchedUsers = json.data?.users ?? [];
      const fetchedTotal = json.data?.total ?? 0;

      // If we're on a page beyond results (e.g. users were deleted), reset to page 1
      // Keep loading=true so there's no flash before the re-fetch
      if (fetchedUsers.length === 0 && page > 1) {
        shouldClearLoading = false;
        setPage(1);
        return;
      }

      setUsers(fetchedUsers);
      setTotal(fetchedTotal);
    } catch {
      setError("Failed to load users");
    } finally {
      if (shouldClearLoading) setLoading(false);
    }
  }, [page, perPage]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      fetchUsers();
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
      setError("You do not have permission to view this page");
    }
  }, [authLoading, isAdmin, fetchUsers]);

  const toggleExpand = (userId: string) => {
    setExpandedUsers((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  };

  const openAction = (user: SessionUser, action: ActionType) => {
    setActionTarget(user);
    setActionType(action);
    setActionError(null);
  };

  const closeAction = () => {
    setActionTarget(null);
    setActionError(null);
    setNewPassword("");
    setShowPassword(false);
  };

  const handleConfirmAction = async () => {
    if (!actionTarget || actionLoading) return;
    setActionLoading(true);
    setActionError(null);

    try {
      let res: Response;

      if (actionType === "resetPassword") {
        if (!newPassword || newPassword.length < 6) {
          setActionError("Password must be at least 6 characters");
          setActionLoading(false);
          return;
        }

        res = await fetch("/api/admin/sessions", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: actionTarget.id,
            newPassword,
          }),
        });
      } else if (actionType === "revoke") {
        res = await fetch(`/api/admin/sessions?userId=${actionTarget.id}`, { method: "DELETE" });
      } else {
        res = await fetch("/api/admin/sessions", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: actionTarget.id,
            action: actionType,
          }),
        });
      }

      const json = await res.json();

      if (!res.ok || !json.success) {
        setActionError(json.error || "Action failed");
        setActionLoading(false);
        return;
      }

      await fetchUsers();
      closeAction();
    } catch {
      setActionError("Something went wrong");
    } finally {
      setActionLoading(false);
    }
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
  if (authLoading || loading) {
    return <PageSkeleton variant="admin" />;
  }

  if (error) {
    return <ErrorState description={error} onRetry={fetchUsers} />;
  }

  if (!isAdmin) {
    return <ErrorState description="You do not have permission to view this page" />;
  }

  const modalConfig = getModalConfig();

  const renderSessions = (user: SessionUser, full?: boolean) => (
    <Stack $full={Boolean(full)}>
      {user.sessions.map((s) => (
        <Row key={s.id}>
          <StyledMonitorIcon size={14} />
          <Stack2>
            <Text2>{s.device}</Text2>
            <Text3>
              IP: {s.ip} · Active: {formatDate(s.lastActiveAt)}
            </Text3>
          </Stack2>
        </Row>
      ))}
    </Stack>
  );

  const renderActions = (user: SessionUser, sessionCount: number, stretch?: boolean) => {
    return (
      <>
        <StyledButton variant="outline" size="sm" $stretch={Boolean(stretch)} onClick={() => openAction(user, "resetPassword")}>
          <KeyRoundIcon size={14} />
          Password
        </StyledButton>
        {sessionCount > 0 && (
          <StyledButton variant="outline" size="sm" $stretch={Boolean(stretch)} onClick={() => openAction(user, "revoke")}>
            <LogOutIcon size={14} />
            Revoke
          </StyledButton>
        )}
        {user.isBanned ? (
          <StyledButton variant="outline" size="sm" $stretch={Boolean(stretch)} onClick={() => openAction(user, "unban")}>
            <ShieldCheckIcon size={14} />
            Unban
          </StyledButton>
        ) : (
          <StyledButton2
            variant="outline"
            size="sm"
            $stretch={Boolean(stretch)}
            onClick={() => openAction(user, "ban")}
          >
            <ShieldOffIcon size={14} />
            Ban
          </StyledButton2>
        )}
      </>
    );
  };

  return (
    <Stack3>
      {/* Header */}
      <Box2>
        <Heading2 level={1}>Session management</Heading2>
        <Paragraph2>
          View all registered users, their active sessions, and manage access.
        </Paragraph2>
      </Box2>

      {users.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <>
          {/* ── Desktop table ── */}
          <Box3>
            <StyledPlainTable>
              <PlainTableHead>
                <StyledPlainTableRow>
                  <StyledPlainTableHeaderCell>User</StyledPlainTableHeaderCell>
                  <StyledPlainTableHeaderCell>Role</StyledPlainTableHeaderCell>
                  <StyledPlainTableHeaderCell>Status</StyledPlainTableHeaderCell>
                  <StyledPlainTableHeaderCell>Sessions</StyledPlainTableHeaderCell>
                  <StyledPlainTableHeaderCell>Last sign in</StyledPlainTableHeaderCell>
                  <StyledPlainTableHeaderCell2>Actions</StyledPlainTableHeaderCell2>
                </StyledPlainTableRow>
              </PlainTableHead>
              <PlainTableBody>
                {users.map((user) => {
                  const isExpanded = expandedUsers.has(user.id);
                  const sessionCount = user.sessions?.length || 0;

                  return (
                    <React.Fragment key={user.id}>
                      <StyledPlainTableRow2>
                        <StyledPlainTableCell>
                          <Text4>{user.displayName || user.email}</Text4>
                          {user.displayName && user.displayName !== user.email && (
                            <Text5>{user.email}</Text5>
                          )}
                        </StyledPlainTableCell>
                        <StyledPlainTableCell>
                          <Badge variant={getRoleBadgeVariant(user.role)}>{user.role || "none"}</Badge>
                        </StyledPlainTableCell>
                        <StyledPlainTableCell>
                          <StatusDot tone={user.isBanned ? "danger" : "success"}>
                            {user.isBanned ? "Banned" : "Active"}
                          </StatusDot>
                        </StyledPlainTableCell>
                        <StyledPlainTableCell>
                          {sessionCount > 0 ? (
                            <StyledButton3 variant="ghost" size="sm" onClick={() => toggleExpand(user.id)}>
                              {isExpanded ? <ChevronDownIcon size={12} /> : <ChevronRightIcon size={12} />}
                              {sessionCount} active
                            </StyledButton3>
                          ) : (
                            <Text6>No sessions</Text6>
                          )}
                        </StyledPlainTableCell>
                        <StyledPlainTableCell2>
                          {formatDate(user.lastSignInAt)}
                        </StyledPlainTableCell2>
                        <StyledPlainTableCell>
                          <Row2>{renderActions(user, sessionCount)}</Row2>
                        </StyledPlainTableCell>
                      </StyledPlainTableRow2>

                      {isExpanded && sessionCount > 0 && (
                        <StyledPlainTableRow3>
                          <StyledPlainTableCell3 colSpan={6}>
                            {renderSessions(user)}
                          </StyledPlainTableCell3>
                        </StyledPlainTableRow3>
                      )}
                    </React.Fragment>
                  );
                })}
              </PlainTableBody>
            </StyledPlainTable>
          </Box3>

          {/* ── Phone cards ── */}
          <Stack4>
            {users.map((user) => {
              const sessionCount = user.sessions?.length || 0;
              const isExpanded = expandedUsers.has(user.id);

              return (
                <Stack5 key={user.id}>
                  <Row3>
                    <Stack6>
                      <Text7>{user.displayName || user.email}</Text7>
                      {user.displayName && user.displayName !== user.email && (
                        <Text8>{user.email}</Text8>
                      )}
                    </Stack6>
                    <StatusDot tone={user.isBanned ? "danger" : "success"}>
                      {user.isBanned ? "Banned" : "Active"}
                    </StatusDot>
                  </Row3>

                  <Row4>
                    <Text9>Role</Text9>
                    <Badge variant={getRoleBadgeVariant(user.role)}>{user.role || "none"}</Badge>
                  </Row4>

                  <Row4>
                    <Text9>Sessions</Text9>
                    {sessionCount > 0 ? (
                      <StyledButton3 variant="ghost" size="sm" onClick={() => toggleExpand(user.id)}>
                        {isExpanded ? <ChevronDownIcon size={12} /> : <ChevronRightIcon size={12} />}
                        {sessionCount} active
                      </StyledButton3>
                    ) : (
                      <Text9>None</Text9>
                    )}
                  </Row4>

                  {isExpanded && sessionCount > 0 && renderSessions(user, true)}

                  <Row4>
                    <Text9>Last sign in</Text9>
                    <Text10>{formatDate(user.lastSignInAt)}</Text10>
                  </Row4>

                  <Row5>{renderActions(user, sessionCount, true)}</Row5>
                </Stack5>
              );
            })}
          </Stack4>

          {/* ── Pagination ── */}
          {total > perPage && (
            <Row6>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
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
                disabled={page >= Math.ceil(total / perPage)}
              >
                Next
              </Button>
            </Row6>
          )}
        </>
      )}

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
            <Stack7>
              <Label htmlFor="reset-password-input">New password</Label>
              <Box4>
                <StyledInput
                  disabled={loading}
                  id="reset-password-input"
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    if (e.repeat || actionLoading || newPassword.length < 6) return;
                    e.preventDefault();
                    handleConfirmAction();
                  }}
                />
                <StyledButton4
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                </StyledButton4>
              </Box4>
              <Text3>Minimum 6 characters</Text3>
            </Stack7>
          )}
        </ConfirmModal>
      )}
    </Stack3>
  );
}
