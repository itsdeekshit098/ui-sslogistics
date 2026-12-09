"use client";

import { useEffect, useState, type ComponentType } from "react";
import { Modal } from "@ui/components/modal";
import { Spinner } from "@ui/components/spinner";

/** A download that takes longer than this is treated as stuck. */
const STUCK_AFTER_MS = 15_000;
/** Below this, the form arrives before "Opening…" would be seen, so nothing is drawn. */
const SHOW_WAIT_AFTER_MS = 300;

interface ModalLikeProps {
  isOpen?: boolean;
  open?: boolean;
  onClose?: () => void;
}

/** Runs once the page has settled, so it never competes with the page's own loading. */
function whenIdle(run: () => void) {
  if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 4_000 });
  else setTimeout(run, 1_500);
}

/**
 * A dialog kept out of the page's own bundle. Use it instead of `next/dynamic`,
 * which shows nothing while the code downloads, so the button looks dead.
 *
 * The code is fetched in the background once the page is idle. If the dialog is
 * opened sooner a spinner shows; if the download fails or stalls, the dialog
 * says so and offers a reload (the only cure for a tab left open over a deploy).
 *
 * @example
 * const TripModal = lazyModal(() => import("../tripModal").then((m) => m.TripModal));
 */
export function lazyModal<P extends object>(
  load: () => Promise<ComponentType<P>>,
  /** For a dialog that stays mounted and opens on something other than `isOpen` / `open`. */
  opensWhen?: (props: P) => boolean,
): ComponentType<P> {
  let Loaded: ComponentType<P> | null = null;
  let pending: Promise<void> | null = null;

  const start = () => {
    pending ??= load().then(
      (component) => {
        Loaded = component;
      },
      (error: unknown) => {
        // Forgotten, so opening the dialog again tries again.
        pending = null;
        throw error;
      },
    );
    return pending;
  };

  if (typeof window !== "undefined" && process.env.NODE_ENV !== "test") {
    // Best-effort: a failure here is retried, and reported, when it is opened.
    whenIdle(() => void start().catch(() => {}));
  }

  return function LazyModal(props: P) {
    const { isOpen, open, onClose } = props as ModalLikeProps;
    const wanted = opensWhen ? opensWhen(props) : isOpen !== false && open !== false;
    const [Component, setComponent] = useState<ComponentType<P> | null>(() => Loaded);
    const [failed, setFailed] = useState(false);
    const [slow, setSlow] = useState(false);

    useEffect(() => {
      if (!wanted || Component) return;
      let current = true;
      const stuck = setTimeout(() => setFailed(true), STUCK_AFTER_MS);
      const wait = setTimeout(() => setSlow(true), SHOW_WAIT_AFTER_MS);
      start()
        .then(() => {
          if (current) setComponent(() => Loaded);
        })
        .catch(() => {
          if (current) setFailed(true);
        })
        .finally(() => {
          clearTimeout(stuck);
          clearTimeout(wait);
        });
      return () => {
        current = false;
        clearTimeout(stuck);
        clearTimeout(wait);
        setFailed(false);
        setSlow(false);
      };
    }, [wanted, Component]);

    if (Component) return <Component {...props} />;
    if (!wanted) return null;

    const close = () => onClose?.();
    if (failed) {
      return (
        <Modal
          open
          size="sm"
          disableBackdropClose
          onOpenChange={(next) => !next && close()}
          title="Couldn't open this"
          description="The connection may be slow, or the app may have been updated. Reload the page and try again."
          secondaryAction={{ label: "Close" }}
          primaryAction={{ label: "Reload page", onClick: () => window.location.reload() }}
        >
          {null}
        </Modal>
      );
    }
    if (!slow) return null;
    return (
      <Modal open standIn size="sm" disableBackdropClose onOpenChange={(next) => !next && close()} title="Opening…">
        <Spinner centered label="Loading…" />
      </Modal>
    );
  };
}
