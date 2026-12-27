"use client";

import { useState } from "react";
import { useTheme } from "@wrksz/themes/client";
import { LogOutIcon, MoonIcon, SettingsIcon, SunIcon } from "@ui/icons";
import { initialsOf } from "@ui/components/avatar";
import { SignOutDialog } from "@/components/signOutButton";
import { useAuth } from "@/context/AuthContext";
import { roleLabel } from "@/lib/roleLabels";
import { canRoleAccessPage, type UserRole } from "@/lib/routePermissions";
import { HeaderPopup } from "./headerPopup";
import { AccountButton, Person, RowButton, RowHint, RowIcon, RowLink, Rows, RowText, RowTitle } from "./desktopHeader.styled";

/** Who is signed in, the theme, Settings (super admin only) and Sign out. */
export function AccountMenu({ buttonRef }: { buttonRef: (node: HTMLElement | null) => void }) {
  const { user, userRole } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [signingOut, setSigningOut] = useState(false);
  const name = user?.displayName || user?.email || "User";
  const dark = resolvedTheme === "dark";
  const details = [user?.email && user.email !== name ? user.email : null, roleLabel(userRole)].filter(Boolean).join(" · ");

  return (
    <>
      <HeaderPopup
        label="Your account"
        width={300}
        testId="header-account-popup"
        trigger={({ ref, ...props }) => (
          <AccountButton
            ref={(node) => {
              ref(node);
              buttonRef(node);
            }}
            aria-label="Your account"
            data-testid="header-account"
            {...props}
          >
            {initialsOf(name)}
          </AccountButton>
        )}
      >
        {(close) => (
          <>
            <Person>
              <RowTitle>{name}</RowTitle>
              {details && <RowHint>{details}</RowHint>}
            </Person>
            <Rows>
              <RowButton type="button" data-testid="header-theme" onClick={() => setTheme(dark ? "light" : "dark")}>
                <RowIcon $quiet>{dark ? <MoonIcon size={18} /> : <SunIcon size={18} />}</RowIcon>
                <RowText>
                  <RowTitle>Theme: {dark ? "dark" : "light"}</RowTitle>
                  <RowHint>Switch to {dark ? "light" : "dark"}</RowHint>
                </RowText>
              </RowButton>
              {userRole && canRoleAccessPage("/admin/settings", userRole as UserRole) && (
                <RowLink href="/admin/settings" onClick={close}>
                  <RowIcon $quiet>
                    <SettingsIcon size={18} />
                  </RowIcon>
                  <RowText>
                    <RowTitle>Settings</RowTitle>
                    <RowHint>Maintenance, app version, lists</RowHint>
                  </RowText>
                </RowLink>
              )}
              <RowButton
                type="button"
                data-testid="header-sign-out"
                onClick={() => {
                  close();
                  setSigningOut(true);
                }}
              >
                <RowIcon $quiet>
                  <LogOutIcon size={18} />
                </RowIcon>
                <RowText>
                  <RowTitle>Sign out</RowTitle>
                  <RowHint>You will need your password again</RowHint>
                </RowText>
              </RowButton>
            </Rows>
          </>
        )}
      </HeaderPopup>
      <SignOutDialog open={signingOut} onOpenChange={setSigningOut} />
    </>
  );
}
