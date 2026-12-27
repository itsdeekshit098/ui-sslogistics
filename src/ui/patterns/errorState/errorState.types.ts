export interface ErrorStateProps {
  /** Main title. Defaults to "The list did not load" on desktop, "Something went wrong" on a phone. */
  title?: string;
  /** Supporting description — defaults to saying to check the internet */
  description?: string;
  /** Callback for the retry button. If omitted, no retry button is shown. */
  onRetry?: () => void;
  /** Label for the retry button — defaults to "Try Again" */
  retryLabel?: string;
  /** Whether the retry action is currently in progress */
  retrying?: boolean;
  /** Additional CSS classes on the root wrapper */
  className?: string;
}
