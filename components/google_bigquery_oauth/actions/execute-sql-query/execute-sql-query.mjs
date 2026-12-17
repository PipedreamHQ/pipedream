import app from "../../google_bigquery_oauth.app.mjs";
import { convertRows } from "../../common/utils.mjs";
import {
  DEFAULT_QUERY_MAX_ROWS,
  QUERY_MAX_WAIT_MS,
  QUERY_POLL_TIMEOUT_MS,
  TIMESTAMP_OUTPUT_FORMAT,
} from "../../common/constants.mjs";

export default {
  key: "google_bigquery_oauth-execute-sql-query",
  name: "Execute SQL Query",
  description: "Runs a GoogleSQL query in BigQuery and returns the rows as JSON objects keyed by column name."
    + " Use this for ad hoc reporting, data exploration, or DML/DDL statements (`INSERT`, `UPDATE`, `DELETE`, `CREATE TABLE`)."
    + " Use **List Datasets**, **List Tables**, and **Get Table Schema** first if you don't already know the available dataset, table, and column names, and reference tables as `` `project.dataset.table` `` (backticks required when the project ID contains dashes), e.g. `` `my-project-123456.sales_data.orders` ``."
    + " Always include a `LIMIT` (and select only the columns you need) for exploratory queries: BigQuery bills by bytes scanned, and results are capped at `Max Rows` (default 1000)."
    + " The response reports `truncated: true` with a `nextPageToken` when more rows existed; pass it to **Get Query Results** with the returned `jobId` and `location` to read the next page."
    + " Set `Dry Run` to validate a query and see its `totalBytesProcessed` without running or paying for it, and `Maximum Bytes Billed` to make an expensive query fail instead of running."
    + " Query parameters are not supported: inline literal values in the SQL text."
    + " Example: `SELECT region, SUM(amount) AS total FROM `my-project.sales_data.orders` GROUP BY region ORDER BY total DESC LIMIT 50` returns `{rows: [{region, total}, ...], rowCount, truncated: false}`."
    + " Integers beyond 2^53 and `NUMERIC` values are returned as strings to keep full precision; `TIMESTAMP` values are ISO 8601 strings."
    + " A query that does not finish within 5 minutes fails with an error that includes the `jobId`; the job keeps running and can be read with **Get Query Results** or stopped with **Cancel Job**."
    + " [See the documentation](https://cloud.google.com/bigquery/docs/reference/rest/v2/jobs/query)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    app,
    projectId: {
      propDefinition: [
        app,
        "projectId",
      ],
    },
    query: {
      type: "string",
      label: "SQL Query",
      description: "The GoogleSQL query to run, e.g. `SELECT name, age FROM `my-project.my_dataset.users` WHERE age > 30 LIMIT 10`. Legacy SQL is not supported.",
    },
    defaultDatasetId: {
      type: "string",
      label: "Default Dataset ID",
      description: "Dataset used for table names in the query that have no dataset, e.g. `sales_data`. It must belong to `projectId`. Use **List Datasets** to find it. Omit if the query uses fully qualified table names.",
      optional: true,
    },
    location: {
      propDefinition: [
        app,
        "location",
      ],
      description: "Where to run the job, e.g. `US`, `EU` or `us-central1`. Must match the location of the datasets the query references. Omit to let BigQuery infer it from the referenced datasets.",
    },
    maxResults: {
      propDefinition: [
        app,
        "maxResults",
      ],
      label: "Max Rows",
      description: `Maximum number of rows to return, e.g. \`500\`. Defaults to \`${DEFAULT_QUERY_MAX_ROWS}\`. It does not limit the query itself or its cost, so add a \`LIMIT\` to the SQL as well.`,
      default: DEFAULT_QUERY_MAX_ROWS,
    },
    maximumBytesBilled: {
      type: "integer",
      label: "Maximum Bytes Billed",
      description: "Fail the query, without charge, if it would bill more than this many bytes, e.g. `1073741824` for 1 GiB. Omit to use the project's default limit.",
      min: 1,
      optional: true,
    },
    dryRun: {
      type: "boolean",
      label: "Dry Run",
      description: "If `true`, validates the query and returns the bytes it would process without running it, e.g. `true`. Defaults to `false`.",
      default: false,
      optional: true,
    },
  },
  async run({ $ }) {
    const {
      projectId, query, defaultDatasetId, location, dryRun, maximumBytesBilled,
    } = this;
    const limit = this.maxResults ?? DEFAULT_QUERY_MAX_ROWS;

    let response = await this.app.runQuery({
      $,
      projectId,
      data: {
        query,
        location,
        useLegacySql: false,
        maxResults: limit,
        timeoutMs: QUERY_POLL_TIMEOUT_MS,
        dryRun,
        maximumBytesBilled: maximumBytesBilled?.toString(),
        defaultDataset: defaultDatasetId && {
          projectId,
          datasetId: defaultDatasetId,
        },
        formatOptions: {
          timestampOutputFormat: TIMESTAMP_OUTPUT_FORMAT,
        },
      },
    });

    if (dryRun) {
      $.export("$summary", `Dry run succeeded: the query would process ${response.totalBytesProcessed} bytes`);
      return {
        dryRun: true,
        totalBytesProcessed: response.totalBytesProcessed,
      };
    }

    const {
      jobId, location: jobLocation,
    } = response.jobReference;

    const deadline = Date.now() + QUERY_MAX_WAIT_MS;
    while (!response.jobComplete) {
      if (Date.now() > deadline) {
        throw new Error(`Query job ${jobId} (location ${jobLocation}) is still running after ${QUERY_MAX_WAIT_MS / 1000} seconds. It keeps running in BigQuery: use Get Query Results to read it later, or Cancel Job to stop it.`);
      }
      response = await this.app.getQueryResults({
        $,
        projectId,
        jobId,
        params: {
          "location": jobLocation,
          "maxResults": limit,
          "timeoutMs": QUERY_POLL_TIMEOUT_MS,
          "formatOptions.timestampOutputFormat": TIMESTAMP_OUTPUT_FORMAT,
        },
      });
    }

    const { schema } = response;
    const rawRows = [
      ...(response.rows ?? []),
    ];
    let pageToken = response.pageToken;

    while (pageToken && rawRows.length < limit) {
      const page = await this.app.getQueryResults({
        $,
        projectId,
        jobId,
        params: {
          "location": jobLocation,
          "maxResults": limit - rawRows.length,
          pageToken,
          "formatOptions.timestampOutputFormat": TIMESTAMP_OUTPUT_FORMAT,
        },
      });
      rawRows.push(...(page.rows ?? []));
      pageToken = page.pageToken;
    }

    const rows = convertRows(schema, rawRows);
    const truncated = Boolean(pageToken);
    const {
      totalRows, totalBytesProcessed, cacheHit, numDmlAffectedRows,
    } = response;

    if (numDmlAffectedRows !== undefined) {
      $.export("$summary", `Statement affected ${numDmlAffectedRows} ${numDmlAffectedRows === "1"
        ? "row"
        : "rows"}`);
    } else if (truncated) {
      $.export("$summary", `Returned ${rows.length} rows (truncated at Max Rows ${limit}, more rows exist); add a LIMIT or narrower filters, or use Get Query Results with the nextPageToken`);
    } else {
      $.export("$summary", `Returned ${rows.length} ${rows.length === 1
        ? "row"
        : "rows"}`);
    }

    return {
      rows,
      rowCount: rows.length,
      totalRows,
      truncated,
      nextPageToken: pageToken ?? null,
      jobId,
      location: jobLocation,
      totalBytesProcessed,
      cacheHit,
      numDmlAffectedRows,
    };
  },
};
