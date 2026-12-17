import app from "../../google_bigquery_oauth.app.mjs";
import { parseRows } from "../../common/utils.mjs";

export default {
  key: "google_bigquery_oauth-insert-rows",
  name: "Insert Rows",
  description: "Streams one or more rows into an existing BigQuery table."
    + " Pass each row as a JSON object string of column names to values, e.g. `{\"name\": \"Jane\", \"age\": 30}`; use **Get Table Schema** first to get exact column names and types, and **List Tables** to find the table ID."
    + " Nested `RECORD` columns are objects and `REPEATED` columns are arrays, e.g. `{\"name\": \"Jane\", \"tags\": [\"a\", \"b\"]}`."
    + " The table must already exist."
    + " By default the whole call is rejected if any row is invalid, and this action fails with the per-row errors. Set `Skip Invalid Rows` to `true` to insert the valid rows and report the rejected ones in `rejectedRows`."
    + " [See the documentation](https://cloud.google.com/bigquery/docs/reference/rest/v2/tabledata/insertAll)",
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
    datasetId: {
      propDefinition: [
        app,
        "datasetId",
      ],
    },
    tableId: {
      propDefinition: [
        app,
        "tableId",
      ],
    },
    rows: {
      type: "string[]",
      label: "Rows",
      description: "The rows to insert, each a JSON object string of column names to values, e.g. `[\"{\\\"name\\\": \\\"Jane\\\", \\\"age\\\": 30}\", \"{\\\"name\\\": \\\"Joe\\\", \\\"age\\\": 25}\"]`. At least one row is required.",
    },
    skipInvalidRows: {
      type: "boolean",
      label: "Skip Invalid Rows",
      description: "If `true`, inserts the valid rows even when some rows are invalid, e.g. `true`. Defaults to `false`, which rejects the whole call if any row is invalid.",
      default: false,
      optional: true,
    },
    ignoreUnknownValues: {
      type: "boolean",
      label: "Ignore Unknown Values",
      description: "If `true`, ignores values for columns that don't exist in the table instead of treating them as errors, e.g. `true`. Defaults to `false`.",
      default: false,
      optional: true,
    },
  },
  async run({ $ }) {
    const rows = parseRows(this.rows);

    const response = await this.app.insertRows({
      $,
      projectId: this.projectId,
      datasetId: this.datasetId,
      tableId: this.tableId,
      data: {
        rows,
        skipInvalidRows: this.skipInvalidRows,
        ignoreUnknownValues: this.ignoreUnknownValues,
      },
    });

    // insertAll answers HTTP 200 even when rows were rejected: errors are
    // reported per row in `insertErrors`.
    const rejectedRows = response.insertErrors ?? [];

    if (rejectedRows.length && !this.skipInvalidRows) {
      throw new Error(`No rows were inserted. BigQuery rejected the request: ${JSON.stringify(rejectedRows)}`);
    }

    const insertedCount = rows.length - rejectedRows.length;

    $.export("$summary", rejectedRows.length
      ? `Inserted ${insertedCount} of ${rows.length} rows into ${this.datasetId}.${this.tableId}; ${rejectedRows.length} rejected`
      : `Inserted ${insertedCount} ${insertedCount === 1
        ? "row"
        : "rows"} into ${this.datasetId}.${this.tableId}`);

    return {
      insertedCount,
      rejectedRows,
    };
  },
};
