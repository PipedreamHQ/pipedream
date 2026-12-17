export const BASE_URL = "https://bigquery.googleapis.com/bigquery/v2";

// Page size for the List actions and Get Table Data
export const DEFAULT_MAX_RESULTS = 100;

// Default row cap for Execute SQL Query
export const DEFAULT_QUERY_MAX_ROWS = 1000;

// How long each getQueryResults call waits server-side for a running query
// https://cloud.google.com/bigquery/docs/reference/rest/v2/jobs/getQueryResults
export const QUERY_POLL_TIMEOUT_MS = 10 * 1000;

// Total time Execute SQL Query waits for a query before giving up and pointing
// the caller at Get Query Results
export const QUERY_MAX_WAIT_MS = 5 * 60 * 1000;

// Returns TIMESTAMP values as ISO 8601 strings instead of float seconds
export const TIMESTAMP_OUTPUT_FORMAT = "ISO8601_STRING";
