"use client";

import { useEffect, useState } from "react";
import { Button } from "@ui/components/button";
import { FullPageNotice } from "@/components/fullPageNotice";

/** Shown in place of the whole portal when it opens and our server does not answer. Tries again by itself when the internet is back. */
export function CannotReach({ onRetry }: { onRetry: () => Promise<void> }) {
  const [trying, setTrying] = useState(false);

  useEffect(() => {
    const retry = () => void onRetry();
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [onRetry]);

  return (
    <FullPageNotice title="Can't reach SS Logistics" message="Check the internet, then try again. This does not sign you out." testId="cannot-reach">
      <Button
        loading={trying}
        onClick={async () => {
          setTrying(true);
          await onRetry();
          setTrying(false);
        }}
      >
        Try again
      </Button>
    </FullPageNotice>
  );
}
