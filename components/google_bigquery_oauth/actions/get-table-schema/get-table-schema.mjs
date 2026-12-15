import app from "../../google_bigquery_oauth.app.mjs";
import { formatFields } from "../../common/utils.mjs";

export default {
  key: "google_bigquery_oauth-get-table-schema",
  name: "Get Table Schema",
  description: "Gets the columns (name, data type, mode, description) and metadata of a BigQuery table or view, without reading any of its data."
    + " Use this before writing a query in **Execute SQL Query** or building rows for **Insert Rows**, so column names and types are exact."
    + " Use **List Tables** first if you don't know the table ID."
    + " `mode` is `NULLABLE`, `REQUIRED` or `REPEATED` (an array column), and `RECORD` columns list their nested `fields`."
    + " The response also includes the table `type`, `location`, `numRows`, `numBytes`, partitioning and clustering settings (useful for cheaper, filtered queries) and, for a view, its defining `viewQuery`."
    + " [See the documentation](https://cloud.google.com/bigquery/docs/reference/rest/v2/tables/get)",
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
  },
  async run({ $ }) {
    const table = await this.app.getTable({
      $,
      projectId: this.projectId,
      datasetId: this.datasetId,
      tableId: this.tableId,
    });

    const columns = formatFields(table.schema?.fields);

    $.export("$summary", `Table ${this.datasetId}.${this.tableId} has ${columns.length} ${columns.length === 1
      ? "column"
      : "columns"}`);

    return {
      projectId: this.projectId,
      datasetId: this.datasetId,
      tableId: this.tableId,
      type: table.type,
      location: table.location,
      description: table.description,
      numRows: table.numRows,
      numBytes: table.numBytes,
      creationTime: table.creationTime,
      lastModifiedTime: table.lastModifiedTime,
      timePartitioning: table.timePartitioning,
      rangePartitioning: table.rangePartitioning,
      clustering: table.clustering,
      viewQuery: table.view?.query,
      columns,
    };
  },
};
