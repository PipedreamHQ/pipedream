export const EXPAND_NOTEBOOK_OPTIONS = [
  "sections",
  "sectionGroups",
];

export const EXPAND_PAGE_OPTIONS = [
  "parentNotebook",
  "parentSection",
];

export const EXPAND_SECTION_OPTIONS = [
  "parentNotebook",
  "parentSectionGroup",
];

// A real OData $filter always has a comparison operator or a filter function.
// Logical words (and / or / not) are deliberately NOT listed: free text such as
// "salt and pepper" contains them but would still 400 at Graph.
export const ODATA_OPERATORS = [
  " eq ",
  " ne ",
  " gt ",
  " ge ",
  " lt ",
  " le ",
  " has ",
];

export const ODATA_FUNCTIONS = [
  "startswith(",
  "endswith(",
  "contains(",
  "tolower(",
  "toupper(",
  "length(",
  "indexof(",
  "substring(",
];

// How many sections the page-search fallback queries in parallel. OneNote allows
// five concurrent requests per user, so stay below that.
export const SECTION_BATCH_SIZE = 3;

// Backoff before each retry of a throttled (429) request during the fallback scan.
// OneNote sends no Retry-After header, so this is a fixed schedule.
export const THROTTLE_RETRY_DELAYS_MS = [
  2000,
  6000,
  18000,
];

// The fallback scan makes about one request per section, and OneNote throttles at
// roughly 120 requests/minute and 400/hour. Above this many sections the scan can't
// finish within a caller's read timeout, so fail fast instead. Tunable.
export const MAX_SCAN_SECTIONS = 100;

// Wall-clock budget for the fallback scan. Aborting beats running into the caller's
// read timeout or the gateway's ~295s limit.
export const SCAN_TIME_BUDGET_MS = 60000;

// Options returned per page of the Page ID picker.
export const PAGE_OPTIONS_LIMIT = 100;
