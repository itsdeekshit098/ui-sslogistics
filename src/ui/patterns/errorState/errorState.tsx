"use client";

import { useIsMobile } from "../../hooks/useIsMobile";
import { AlertCircleIcon } from "../../icons";
import { BackButton, Description, IconBox, RetryButton, RetryIcon, Root, Title } from "./errorState.styles";
import type { ErrorStateProps } from "./errorState.types";

const PHONE_WORDS = {
  title: "Something went wrong",
  description: "We couldn’t load the data. Please check your connection and try again.",
  retry: "Try Again",
};
const DESKTOP_WORDS = {
  title: "The list did not load",
  description: "Your data is safe. Check the internet and try again.",
  retry: "Try again",
};

/** A list or a page that could not be loaded, with a way to ask again. */
export function ErrorState({
  title,
  description,
  onRetry,
  retryLabel,
  retrying = false,
  onBack,
  backLabel,
  className,
}: ErrorStateProps) {
  const phone = useIsMobile();
  const words = phone ? PHONE_WORDS : DESKTOP_WORDS;
  return (
    <Root data-testid="error-state" data-ui="error-state" className={className}>
      <IconBox>
        <AlertCircleIcon size={32} />
      </IconBox>
      <Title data-testid="error-state-title">{title ?? words.title}</Title>
      <Description data-testid="error-state-description">{description ?? words.description}</Description>
      {onRetry && (
        <RetryButton
          data-testid="error-state-retry-btn"
          variant={phone ? "outline" : "default"}
          size="sm"
          onClick={onRetry}
          disabled={retrying}
        >
          {(phone || retrying) && <RetryIcon size={16} $spinning={retrying} />}
          {retrying ? "Retrying..." : (retryLabel ?? words.retry)}
        </RetryButton>
      )}
      {onBack && (
        <BackButton data-testid="error-state-back-btn" variant="ghost" size="sm" onClick={onBack}>
          {backLabel ?? "Go back"}
        </BackButton>
      )}
    </Root>
  );
}
