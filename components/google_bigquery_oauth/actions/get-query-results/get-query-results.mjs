import app from "../../google_bigquery_oauth.app.mjs";
import { convertRows } from "../../common/utils.mjs";
import {
  QUERY_POLL_TIMEOUT_MS, TIMESTAMP_OUTPUT_FORMAT,
} from "../../common/constants.mjs";

export default {
  key: "google_bigquery_oauth-get-query-results",
  name: "Get Query Results",
  description: "Reads the rows produced by an earlier query job, one page at a time, as JSON objects keyed by column name."
    + " Use this to fetch the next page of a truncated **Execute SQL Query** result (pass its `jobId`, `location`, and `nextPageToken`), or to collect the result of a query that was still running when **Execute SQL Query** gave up."
    + " Waits up to 10 seconds for a running job; if the response has `jobComplete: false`, the job is still running, so call this again later or use **Get Job** to check its state."
    + " [See the documentation](https://cloud.google.com/bigquery/docs/reference/rest/v2/jobs/getQueryResults)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    projectId: {
      propDefinition: [
        app,
        "projectId",
      ],
      description: "The ID of the project that ran the job, e.g. `my-project-123456`. Use the same project passed to **Execute SQL Query**.",
    },
    jobId: {
      propDefinition: [
        app,
        "jobId",
      ],
    },
    location: {
      propDefinition: [
        app,
        "location",
      ],
    },
    maxResults: {
      propDefinition: [
        app,
        "maxResults",
      ],
      label: "Max Rows",
      description: "Maximum number of rows to return in this page, e.g. `500`. Defaults to `100`. If more rows exist, the response includes `nextPageToken`.",
    },
    pageToken: {
      propDefinition: [
        app,
        "pageToken",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.getQueryResults({
      $,
      projectId: this.projectId,
      jobId: this.jobId,
      params: {
        "location": this.location,
        "maxResults": this.maxResults,
        "pageToken": this.pageToken,
        "timeoutMs": QUERY_POLL_TIMEOUT_MS,
        "formatOptions.timestampOutputFormat": TIMESTAMP_OUTPUT_FORMAT,
      },
    });

    if (!response.jobComplete) {
      $.export("$summary", `Job ${this.jobId} is still running`);
      return {
        jobComplete: false,
        jobId: this.jobId,
        rows: [],
        rowCount: 0,
        nextPageToken: null,
      };
    }

    const rows = convertRows(response.schema, response.rows);

    $.export("$summary", `Returned ${rows.length} ${rows.length === 1
      ? "row"
      : "rows"}${response.pageToken
      ? " (more pages available)"
      : ""}`);

    return {
      jobComplete: true,
      jobId: this.jobId,
      rows,
      rowCount: rows.length,
      totalRows: response.totalRows,
      nextPageToken: response.pageToken ?? null,
      totalBytesProcessed: response.totalBytesProcessed,
      cacheHit: response.cacheHit,
      numDmlAffectedRows: response.numDmlAffectedRows,
    };
  },
};
