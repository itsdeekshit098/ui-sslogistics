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
import type { Tone } from "../../styles/tone";
import {
  Body,
  CloseButton,
  Content,
  Description,
  ErrorSlot,
  Footer,
  FooterEnd,
  FooterStart,
  Header,
  Overlay,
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
  /** A footer says a save is in progress. */
  setFooterBusy: (busy: boolean) => void;
}>({
  open: false,
  onOpenChange: () => {},
  titleId: "",
  pressStartedInside: () => {},
  takePressStartedInside: () => false,
  placement: "center",
  hideCloseButton: false,
  requestClose: () => {},
  setFooterBusy: () => {},
});

const SIZE_WIDTH: Record<ModalSize, string> = {
  sm: "400px",
  md: "512px",
  lg: "720px",
  xl: "960px",
  full: "100%",
};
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

  // The topmost open layer takes Escape: a nested modal, or a popover inside
  // this one, closes before this modal does (see useEscapeKey).
  useEscapeKey(requestClose, open && !disableEscapeClose);
  useModalSideEffects(open);

  if (!open) return null;

  const handleOverlayClick = () => {
    // A drag that starts inside the dialog (selecting text in a field) and ends
    // on the backdrop is not a click on the backdrop.
    if (takePressStartedInside()) return;
    if (!disableBackdropClose) requestClose();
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
        <Body aria-busy={busy || undefined}>
          {error && (
            <ErrorSlot>
              <Alert tone="danger" scrollIntoView>
                {error}
              </Alert>
            </ErrorSlot>
          )}
          {children}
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
        setFooterBusy,
      }}
    >
      <Overlay data-ui="modal-overlay" $nested={nested} $placement={placement} onClick={handleOverlayClick}>
        {layout}
      </Overlay>
    </ModalContext.Provider>
  );

  if (typeof document !== "undefined") {
    return createPortal(modalNode, document.body);
  }

  return modalNode;
};

export const ModalContent: FC<ModalContentProps> = ({ children, ...rest }) => {
  const { titleId, pressStartedInside, takePressStartedInside, size, width, height, placement, hideCloseButton, requestClose } =
    useContext(ModalContext);
  const contentRef = useRef<HTMLDivElement>(null);

  // Move focus into the dialog on mount so screen readers and keyboard users
  // are immediately placed inside the modal.
  useEffect(() => {
    contentRef.current?.focus();
  }, []);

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

export const ModalBody: FC<ModalBodyProps> = (props) => <Body {...props} />;

export const ModalHeader: FC<ModalHeaderProps> = (props) => <Header {...props} />;

export const ModalTitle: FC<ModalTitleProps> = (props) => {
  const { titleId } = useContext(ModalContext);
  return <Title data-ui="modal-title" id={titleId || undefined} {...props} />;
};

export const ModalDescription: FC<ModalDescriptionProps> = (props) => <Description {...props} />;

export const ModalFooter: FC<ModalFooterProps> = ({ primaryAction, secondaryAction, busy, children, ...props }) => {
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
      {children}
      {secondaryAction && renderModalAction(secondaryAction, "secondary", shared)}
      {primaryAction && renderModalAction(primaryAction, "primary", shared)}
    </Footer>
  );
};
