export interface ErrorStateProps {
  /** Main title. Defaults to "The list did not load" on desktop, "Something went wrong" on a phone. */
  title?: string;
  /** Supporting description — defaults to saying to check the internet */
  description?: string;
  /** Callback for the retry button. If omitted, no retry button is shown. */
  onRetry?: () => void;
  /** Label for the retry button — defaults to "Try Again" */
  retryLabel?: string;
  /** Leaves the page, for a record that may not exist. If omitted, no such button is shown. */
  onBack?: () => void;
  /** Where `onBack` goes: "All loans". Defaults to "Go back". */
  backLabel?: string;
  /** Whether the retry action is currently in progress */
  retrying?: boolean;
  /** Additional CSS classes on the root wrapper */
  className?: string;
}
