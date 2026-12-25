"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FC,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { AlertCircleIcon, AlertTriangleIcon, BadgeCheckIcon, XIcon } from "../../icons";
import { Alert } from "../alert";
import { Button } from "../button";
import { useEscapeKey } from "../../hooks/useEscapeKey";
import { useSheetExit } from "../../hooks/useSheetExit";
import { useDragToDismiss } from "../../hooks/useDragToDismiss";
import { media } from "../../tokens/media";
import type { Tone } from "../../styles/tone";
import {
  Body,
  CloseButton,
  Content,
  Description,
  ErrorSlot,
  BodyCard,
  Footer,
  FooterEnd,
  FooterStart,
  FooterSummary,
  FooterDetail,
  FooterHeadline,
  Header,
  Overlay,
  SheetLayer,
  Title,
  TitleIcon,
} from "./modal.styles";
import type {
  ModalAction,
  ModalPlacement,
  ModalProps,
  ModalSize,
  ModalContentProps,
  ModalBodyProps,
  ModalHeaderProps,
  ModalFooterProps,
  ModalTitleProps,
  ModalDescriptionProps,
} from "./modal.types";

const ModalContext = createContext<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Unique per modal, so stacked dialogs never share a title id. */
  titleId: string;
  /** A mouse press began inside the dialog (it may end outside: a text selection drag). */
  pressStartedInside: () => void;
  /** Reads and clears that flag. */
  takePressStartedInside: () => boolean;
  size?: ModalSize;
  width?: number | string;
  height?: number | string;
  placement: ModalPlacement;
  hideCloseButton: boolean;
  /** Closes unless a save is in progress. */
  requestClose: () => void;
  /** A stray close (backdrop, Escape, a pull down): asks first when something was typed. */
  dismiss: () => void;
  /** A footer says a save is in progress. */
  setFooterBusy: (busy: boolean) => void;
  /** Something was typed or picked in the dialog. */
  markEdited: () => void;
}>({
  open: false,
  onOpenChange: () => {},
  titleId: "",
  pressStartedInside: () => {},
  takePressStartedInside: () => false,
  placement: "center",
  hideCloseButton: false,
  requestClose: () => {},
  dismiss: () => {},
  setFooterBusy: () => {},
  markEdited: () => {},
});

/** Picking one of these is an answer, like typing: custom pickers fire no input event. */
const PICKABLE = '[role="option"], [role="gridcell"], [role="radio"], [role="checkbox"], [role="switch"]';

/** Where a dialog becomes a bottom sheet (matches `media.narrow`). */
const SHEET_QUERY = media.narrow.replace("@media ", "");

const SIZE_WIDTH: Record<ModalSize, string> = {
  sm: "400px",
  md: "512px",
  lg: "720px",
  xl: "960px",
  full: "100%",
};
/** A backdrop click this soon after opening is the tail of a double click on the button that opened it. */
const OPENING_CLICK_MS = 400;
const toCss = (v: number | string) => (typeof v === "number" ? `${v}px` : v);

const TONE_ICON = {
  danger: AlertTriangleIcon,
  warning: AlertTriangleIcon,
  info: AlertCircleIcon,
  success: BadgeCheckIcon,
} as const;

/** A footer button, for both the ready-made layout and `ModalFooter`. */
function renderModalAction(
  action: ModalAction,
  kind: "primary" | "secondary",
  { busy, tone, close }: { busy: boolean; tone?: Tone; close: () => void },
) {
  const closes = action.closes ?? kind === "secondary";
  return (
    <Button
      type={action.type ?? "button"}
      form={action.form}
      variant={action.variant ?? (kind === "secondary" ? "outline" : tone === "danger" ? "destructive" : "default")}
      loading={action.loading}
      disabled={action.disabled || busy}
      icon={action.icon}
      onClick={
        action.type === "submit"
          ? action.onClick
          : () => {
              action.onClick?.();
              if (closes) close();
            }
      }
      data-testid={action["data-testid"]}
    >
      {action.label}
    </Button>
  );
}

/** How many modals hold the page still. The page scrolls again when the last one closes. */
let scrollLocks = 0;

/** Keeps the page behind an open modal from scrolling, and gives focus back to what opened it. */
function useModalSideEffects(open: boolean) {
  // A layout effect, so the opener is read before the dialog moves focus into itself.
  useLayoutEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    if (scrollLocks++ === 0) document.body.style.overflow = "hidden";
    return () => {
      if (--scrollLocks === 0) document.body.style.overflow = "";
      // After the dialog has unmounted, return to where the person was.
      if (opener && opener.isConnected) opener.focus?.();
    };
  }, [open]);
}

export const Modal: FC<ModalProps> = ({
  children,
  open,
  onOpenChange,
  nested = false,
  disableBackdropClose = false,
  disableEscapeClose = false,
  standIn = false,
  title,
  description,
  icon,
  tone = "neutral",
  error,
  primaryAction,
  secondaryAction,
  footerStart,
  footer,
  busy = false,
  hideCloseButton = false,
  size,
  width,
  height,
  placement = "center",
  onClose,
  className,
}) => {
  const titleId = useId();
  const pressRef = useRef(false);
  const pressStartedInside = () => {
    pressRef.current = true;
  };
  const takePressStartedInside = () => {
    const was = pressRef.current;
    pressRef.current = false;
    return was;
  };

  const [footerBusy, setFooterBusy] = useState(false);

  // Every way of closing goes through here, so a save in progress can hold the dialog open.
  const requestClose = () => {
    if (busy || footerBusy) return;
    onOpenChange(false);
    onClose?.();
  };

  // A stray click or Escape must not throw away what was typed: it asks first.
  // Cancel and × are deliberate, so they close straight away.
  const openedAt = useRef(0);
  useEffect(() => {
    if (open) openedAt.current = Date.now();
  }, [open]);

  const editedRef = useRef(false);
  const [askDiscard, setAskDiscard] = useState(false);
  const markEdited = () => {
    editedRef.current = true;
  };
  useEffect(() => {
    if (!open) editedRef.current = false;
  }, [open]);
  const dismiss = () => {
    if (busy || footerBusy) return;
    if (editedRef.current) setAskDiscard(true);
    else requestClose();
  };

  // The topmost open layer takes Escape: a nested modal, or a popover inside
  // this one, closes before this modal does (see useEscapeKey).
  useEscapeKey(dismiss, open && !disableEscapeClose);
  useModalSideEffects(open);
  // On a phone a copy of the sheet slides away after it closes.
  const exitRef = useSheetExit(SHEET_QUERY);

  if (!open) return null;

  const handleOverlayClick = () => {
    const pressed = takePressStartedInside();
    if (Date.now() - openedAt.current < OPENING_CLICK_MS) return;
    // A drag that starts inside the dialog (selecting text in a field) and ends
    // on the backdrop is not a click on the backdrop.
    if (pressed) return;
    if (!disableBackdropClose) dismiss();
  };

  const renderAction = (action: ModalAction, kind: "primary" | "secondary") =>
    renderModalAction(action, kind, { busy, tone, close: requestClose });

  const ToneIcon = tone in TONE_ICON ? TONE_ICON[tone as keyof typeof TONE_ICON] : null;
  const resolvedIcon = icon === undefined ? (ToneIcon ? <ToneIcon size={20} /> : null) : icon;
  const hasFooter = footer !== undefined || primaryAction || secondaryAction || footerStart;

  // With a `title` the modal draws its own header, body and footer.
  const layout =
    title === undefined ? (
      children
    ) : (
      <ModalContent className={className}>
        <Header>
          <ModalTitle>
            {resolvedIcon && <TitleIcon $tone={tone} aria-hidden="true">{resolvedIcon}</TitleIcon>}
            {title}
          </ModalTitle>
          {description && <Description>{description}</Description>}
        </Header>
        <Body data-ui="modal-body" aria-busy={busy || undefined}>
          {error && (
            <ErrorSlot>
              <Alert tone="danger" scrollIntoView>
                {error}
              </Alert>
            </ErrorSlot>
          )}
          <BodyCard>{children}</BodyCard>
        </Body>
        {hasFooter && (
          <Footer data-ui="modal-footer">
            {footerStart && <FooterStart>{footerStart}</FooterStart>}
            <FooterEnd>
              {footer ?? (
                <>
                  {secondaryAction && renderAction(secondaryAction, "secondary")}
                  {primaryAction && renderAction(primaryAction, "primary")}
                </>
              )}
            </FooterEnd>
          </Footer>
        )}
      </ModalContent>
    );

  const modalNode = (
    <ModalContext.Provider
      value={{
        open,
        onOpenChange,
        titleId,
        pressStartedInside,
        takePressStartedInside,
        size,
        width,
        height,
        placement,
        hideCloseButton,
        requestClose,
        dismiss,
        setFooterBusy,
        markEdited,
      }}
    >
      <Overlay data-ui="modal-overlay" $nested={nested} $placement={placement} onClick={handleOverlayClick}>
        {layout}
      </Overlay>
      {askDiscard && (
        <Modal
          open
          nested
          size="sm"
          disableBackdropClose
          onOpenChange={(next) => !next && setAskDiscard(false)}
          title="Discard your changes?"
          description="What you've entered here hasn't been saved."
          secondaryAction={{ label: "Keep editing" }}
          primaryAction={{
            label: "Discard",
            variant: "destructive",
            onClick: () => {
              setAskDiscard(false);
              requestClose();
            },
          }}
        >
          {null}
        </Modal>
      )}
    </ModalContext.Provider>
  );

  const shown = (
    <SheetLayer ref={exitRef} data-sheet-stand-in={standIn || undefined}>
      {modalNode}
    </SheetLayer>
  );

  if (typeof document !== "undefined") {
    return createPortal(shown, document.body);
  }

  return shown;
};

export const ModalContent: FC<ModalContentProps> = ({ children, ...rest }) => {
  const { open, titleId, pressStartedInside, takePressStartedInside, size, width, height, placement, hideCloseButton, requestClose, dismiss, markEdited } =
    useContext(ModalContext);
  const contentRef = useRef<HTMLDivElement>(null);
  // A phone sheet can be pulled down by its top edge to close it.
  useDragToDismiss(contentRef, { enabled: open && placement === "center", onDismiss: dismiss, query: SHEET_QUERY });

  // Move focus into the dialog on mount so screen readers and keyboard users
  // are immediately placed inside the modal.
  useEffect(() => {
    contentRef.current?.focus();
  }, []);

  // After a save is refused, bring the first wrong field into view: in a long
  // form it is often above or below what is on screen. Waits a moment so the
  // errors are drawn, and so it wins over a summary message scrolling itself.
  const revealFirstError = () => {
    setTimeout(() => {
      // The topmost one on screen, which is not always first in the markup: a
      // phone sheet may put a form's sections in its own order.
      const top = (el: Element) => el.getBoundingClientRect().top;
      const wrong = [...(contentRef.current?.querySelectorAll<HTMLElement>('[aria-invalid="true"]') ?? [])]
        .sort((a, b) => top(a) - top(b))[0];
      wrong?.scrollIntoView?.({ block: "center" });
      // A search dropdown opens its list on focus, which would cover the form.
      if (wrong?.getAttribute("role") !== "combobox") wrong?.focus?.({ preventScroll: true });
    }, 80);
  };

  // Trap Tab/Shift+Tab focus within the dialog so keyboard focus can't
  // escape into the page behind the overlay while it's open.
  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !contentRef.current) return;

    const focusable = contentRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (e.shiftKey) {
      if (active === first || active === contentRef.current) {
        e.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <Content
      {...rest}
      $maxWidth={width !== undefined ? toCss(width) : size ? SIZE_WIDTH[size] : undefined}
      $height={height !== undefined ? toCss(height) : undefined}
      data-ui="modal-content"
      data-placement={placement}
      data-size={size}
      ref={contentRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1} // Makes the container programmatically focusable
      onMouseDown={pressStartedInside}
      onClick={(e) => {
        // Prevent clicks inside the modal from closing it.
        e.stopPropagation();
        takePressStartedInside();
      }}
      onKeyDown={handleKeyDown}
      // Capture, so pickers drawn in a popover outside this box still count.
      onInput={markEdited}
      onClickCapture={(e) => {
        const target = e.target as Element;
        if (target.closest?.(PICKABLE)) markEdited();
        if (target.closest?.('[data-ui="modal-footer"] button, button[type="submit"]')) revealFirstError();
      }}
    >
      {!hideCloseButton && (
        <CloseButton data-ui="modal-close" onClick={requestClose} aria-label="Close">
          <XIcon size={16} />
        </CloseButton>
      )}
      {children}
    </Content>
  );
};

export const ModalBody: FC<ModalBodyProps> = ({ children, ...props }) => (
  <Body data-ui="modal-body" {...props}>
    <BodyCard>{children}</BodyCard>
  </Body>
);

export const ModalHeader: FC<ModalHeaderProps> = (props) => <Header {...props} />;

export const ModalTitle: FC<ModalTitleProps> = (props) => {
  const { titleId } = useContext(ModalContext);
  return <Title data-ui="modal-title" id={titleId || undefined} {...props} />;
};

export const ModalDescription: FC<ModalDescriptionProps> = (props) => <Description {...props} />;

export const ModalFooter: FC<ModalFooterProps> = ({ primaryAction, secondaryAction, busy, summary, detail, children, ...props }) => {
  const { requestClose, setFooterBusy } = useContext(ModalContext);
  const saving = Boolean(busy || primaryAction?.loading);

  // Holds the dialog open (Escape, backdrop, close button) while saving.
  useEffect(() => {
    if (!saving) return;
    setFooterBusy(true);
    return () => setFooterBusy(false);
  }, [saving, setFooterBusy]);

  const shared = { busy: saving, close: requestClose };
  return (
    <Footer data-ui="modal-footer" {...props}>
      {(summary != null || detail != null) && (
        <FooterSummary data-ui="modal-footer-summary">
          {summary != null && <FooterHeadline>{summary}</FooterHeadline>}
          {detail != null && <FooterDetail>{detail}</FooterDetail>}
        </FooterSummary>
      )}
      {children}
      {secondaryAction && renderModalAction(secondaryAction, "secondary", shared)}
      {primaryAction && renderModalAction(primaryAction, "primary", shared)}
    </Footer>
  );
};
