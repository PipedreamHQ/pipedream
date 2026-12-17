import app from "../../google_bigquery_oauth.app.mjs";
import { convertRows } from "../../common/utils.mjs";
import { TIMESTAMP_OUTPUT_FORMAT } from "../../common/constants.mjs";

export default {
  key: "google_bigquery_oauth-get-table-data",
  name: "Get Table Data",
  description: "Reads rows directly from a BigQuery table, in table order, as JSON objects keyed by column name, without running a query."
    + " Use this to preview a table's contents or page through a whole table; it is free of query charges. Use **Execute SQL Query** instead when you need filtering, sorting, joins or aggregation."
    + " Use **List Tables** to find the table ID and **Get Table Schema** to see its columns."
    + " Views and external tables cannot be read this way,."
    + " Returns up to `Max Rows` rows per call: if the response includes `nextPageToken`, pass it as `Page Token` to get the next page. `totalRows` is the total number of rows in the table."
    + " Integers beyond 2^53 and `NUMERIC` values are returned as strings to keep full precision; `TIMESTAMP` values are ISO 8601 strings."
    + " [See the documentation](https://cloud.google.com/bigquery/docs/reference/rest/v2/tabledata/list)",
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
    maxResults: {
      propDefinition: [
        app,
        "maxResults",
      ],
      label: "Max Rows",
      description: "Maximum number of rows to return in one call, e.g. `50`. Defaults to `100`. If more rows exist, the response includes `nextPageToken`.",
    },
    pageToken: {
      propDefinition: [
        app,
        "pageToken",
      ],
    },
  },
  async run({ $ }) {
    const {
      projectId, datasetId, tableId,
    } = this;

    // The data endpoint returns raw cells without a schema, so fetch both
    const [
      table,
      data,
    ] = await Promise.all([
      this.app.getTable({
        $,
        projectId,
        datasetId,
        tableId,
      }),
      this.app.listTableData({
        $,
        projectId,
        datasetId,
        tableId,
        params: {
          "maxResults": this.maxResults,
          "pageToken": this.pageToken,
          "formatOptions.timestampOutputFormat": TIMESTAMP_OUTPUT_FORMAT,
        },
      }),
    ]);

    const rows = convertRows(table.schema, data.rows);

    $.export("$summary", `Returned ${rows.length} ${rows.length === 1
      ? "row"
      : "rows"} from ${datasetId}.${tableId}${data.pageToken
      ? " (more pages available)"
      : ""}`);

    return {
      rows,
      rowCount: rows.length,
      totalRows: data.totalRows,
      nextPageToken: data.pageToken ?? null,
    };
  },
};
