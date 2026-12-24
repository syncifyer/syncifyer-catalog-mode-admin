import type { SyncifyerRootProps } from "@syncifyer/react";
import { __ } from "src/i18n";

type UiStrings = NonNullable<SyncifyerRootProps["strings"]>;

/** Every built-in text of the UI package, translated with this plugin's text domain. */
export const getUiStrings = (): UiStrings => ({
  // General
  close: __("Close", "syncifyer-catalog-mode"),
  dismiss: __("Dismiss", "syncifyer-catalog-mode"),
  clear: __("Clear", "syncifyer-catalog-mode"),
  loading: __("Loading", "syncifyer-catalog-mode"),
  cancel: __("Cancel", "syncifyer-catalog-mode"),
  apply: __("Apply", "syncifyer-catalog-mode"),
  confirm: __("Confirm", "syncifyer-catalog-mode"),
  optional: __("Optional", "syncifyer-catalog-mode"),
  moreInfo: __("More information", "syncifyer-catalog-mode"),
  learnMore: __("Learn more", "syncifyer-catalog-mode"),
  // Search / lists
  search: __("Search…", "syncifyer-catalog-mode"),
  searching: __("Searching…", "syncifyer-catalog-mode"),
  searchingStatus: __("Searching", "syncifyer-catalog-mode"),
  noResults: __("No results found.", "syncifyer-catalog-mode"),
  removeItem: __("Remove {label}", "syncifyer-catalog-mode"),
  commandPlaceholder: __("Search or jump to…", "syncifyer-catalog-mode"),
  commandPalette: __("Command palette", "syncifyer-catalog-mode"),
  // Pagination
  pagination: __("Pagination", "syncifyer-catalog-mode"),
  previousPage: __("Previous page", "syncifyer-catalog-mode"),
  nextPage: __("Next page", "syncifyer-catalog-mode"),
  // Dates & times
  openCalendar: __("Open calendar", "syncifyer-catalog-mode"),
  chooseTime: __("Choose time", "syncifyer-catalog-mode"),
  times: __("Times", "syncifyer-catalog-mode"),
  pickDateRange: __("Pick a date range", "syncifyer-catalog-mode"),
  dateRangePresets: __("Date range presets", "syncifyer-catalog-mode"),
  last7Days: __("Last 7 days", "syncifyer-catalog-mode"),
  last30Days: __("Last 30 days", "syncifyer-catalog-mode"),
  last90Days: __("Last 90 days", "syncifyer-catalog-mode"),
  thisMonth: __("This month", "syncifyer-catalog-mode"),
  // Data table
  selectAllRows: __("Select all rows", "syncifyer-catalog-mode"),
  selectRow: __("Select row {id}", "syncifyer-catalog-mode"),
  rowActions: __("Row actions", "syncifyer-catalog-mode"),
  bulkActions: __("Bulk actions", "syncifyer-catalog-mode"),
  clearSelection: __("Clear selection", "syncifyer-catalog-mode"),
  rowsPerPage: __("Rows per page", "syncifyer-catalog-mode"),
  reorderColumn: __("Reorder {name} column", "syncifyer-catalog-mode"),
  resizeColumn: __("Resize {name} column", "syncifyer-catalog-mode"),
  sortAscending: __("Sort ascending", "syncifyer-catalog-mode"),
  sortDescending: __("Sort descending", "syncifyer-catalog-mode"),
  hideColumn: __("Hide column", "syncifyer-catalog-mode"),
  pinLeft: __("Pin left", "syncifyer-catalog-mode"),
  pinRight: __("Pin right", "syncifyer-catalog-mode"),
  unpin: __("Unpin", "syncifyer-catalog-mode"),
  toggleColumns: __("Toggle columns", "syncifyer-catalog-mode"),
  resetView: __("Reset view", "syncifyer-catalog-mode"),
  // Plugin shell & forms
  save: __("Save", "syncifyer-catalog-mode"),
  discard: __("Discard", "syncifyer-catalog-mode"),
  unsavedChanges: __("Unsaved changes", "syncifyer-catalog-mode"),
  leaveWarning: __("You have unsaved changes. Leave this page?", "syncifyer-catalog-mode"),
  errorTitle: __("Something went wrong", "syncifyer-catalog-mode"),
  errorDescription: __("This part of the page could not be shown. Try again, or reload the page.", "syncifyer-catalog-mode"),
  tryAgain: __("Try again", "syncifyer-catalog-mode"),
});
