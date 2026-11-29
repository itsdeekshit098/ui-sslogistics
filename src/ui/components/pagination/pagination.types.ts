export interface PaginationProps {
  page: number;
  totalCount: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  pageSizeOptions?: number[];
  /** The page-size picker. Default true. (Desktop; phones always "Load more".) */
  showPageSize?: boolean;
  /** The "1 - 10 of 42" text. Default true. */
  showPageStatus?: boolean;
  /** Buttons that jump to the first and last page. */
  showFirstAndLast?: boolean;
  /** How many page numbers and gaps to show at most; at least 7, the default. */
  visiblePages?: number;
  className?: string;
  /** The list is fetching — shows a spinner on the phone "Load more". */
  loading?: boolean;
  /** Phones: load the next batch automatically when the end of the list
   * scrolls into view (timelines like the activity log) instead of waiting
   * for a tap on "Load more". */
  autoLoad?: boolean;
}
