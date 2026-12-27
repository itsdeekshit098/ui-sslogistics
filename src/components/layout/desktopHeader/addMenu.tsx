"use client";

import { Button } from "@ui/components/button";
import { PlusIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/routePermissions";
import { addItemsFor } from "./desktopHeader.utils";
import { HeaderPopup } from "./headerPopup";
import { RowHint, RowIcon, RowLink, Rows, RowText, RowTitle } from "./desktopHeader.styled";

/** Add: the same forms as the phone's "+", filtered by role. A driver records only diesel, which Home and Diesel already offer. */
export function AddMenu() {
  const { userRole } = useAuth();
  const items = addItemsFor(userRole as UserRole | null);
  if (items.length < 2) return null;
  return (
    <HeaderPopup
      label="Add"
      width={320}
      testId="header-add-popup"
      trigger={({ ref, ...props }) => (
        <Button ref={ref} variant="outline" icon={<PlusIcon size={16} />} data-testid="header-add" {...props}>
          Add
        </Button>
      )}
    >
      {(close) => (
        <Rows>
          {items.map(({ id, label, hint, href, icon: Icon }) => (
            <RowLink key={id} href={href} onClick={close} data-testid={`header-add-${id}`}>
              <RowIcon>
                <Icon size={20} aria-hidden="true" />
              </RowIcon>
              <RowText>
                <RowTitle>{label}</RowTitle>
                <RowHint>{hint}</RowHint>
              </RowText>
            </RowLink>
          ))}
        </Rows>
      )}
    </HeaderPopup>
  );
}
