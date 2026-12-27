export interface ActivityLogEntry {
  id: number;
  action: string;
  user_id: string | null;
  user_email: string | null;
  user_display_name: string | null;
  table_name: string;
  /** The current name of the driver, vehicle or client the entry points at. */
  subject_name?: string;
  record_id: number | null;
  details: Record<string, unknown>;
  created_at: string;
}

export interface ActivityLogResponse {
  data: ActivityLogEntry[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Response from DELETE /api/activity-log — `count` on a dry run, `deleted`
 * once entries are actually removed. */
export interface ActivityLogPurgeResponse {
  cutoff: string;
  count?: number;
  deleted?: number;
  dryRun?: boolean;
}

/** What the log can be narrowed by; an empty string is "not chosen". */
export interface ActivityFilters {
  /** Wide screens: who did it, or the vehicle, driver or client. */
  search: string;
  /** Phones and the filter pop-up: who did it. */
  person: string;
  kind: string;
  area: string;
  /** YYYY-MM-DD, India days. */
  from: string;
  to: string;
}
