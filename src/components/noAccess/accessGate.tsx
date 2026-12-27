"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Button } from "@ui/components/button";
import { FullPageNotice } from "@/components/fullPageNotice";
import { SignOutDialog } from "@/components/signOutButton";
import { deniedPage, deniedReason } from "@/lib/pageAccess";

/**
 * A page the role may not open sends its visitor to `/admin?denied=…` (the
 * middleware does it, before the page exists). On desktop that is a page
 * saying why; a phone goes on to Home as before.
 */
export function AccessGate({ role, enabled, children }: { role: string | null; enabled: boolean; children: ReactNode }) {
  const pathname = usePathname();
  const denied = deniedPage(useSearchParams().get("denied"), role);
  const [signingOut, setSigningOut] = useState(false);
  if (!enabled || pathname !== "/admin" || !denied) return children;
  return (
    <>
      <FullPageNotice title="You can’t open this page" message={deniedReason(denied)} testId="no-access">
        <Button size="lg" asChild>
          <Link href="/admin">Go home</Link>
        </Button>
        <Button size="lg" variant="outline" onClick={() => setSigningOut(true)}>
          Sign out
        </Button>
      </FullPageNotice>
      <SignOutDialog open={signingOut} onOpenChange={setSigningOut} />
    </>
  );
}
