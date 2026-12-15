import app from "../../google_bigquery_oauth.app.mjs";

export default {
  key: "google_bigquery_oauth-list-tables",
  name: "List Tables",
  description: "Lists the tables and views in a BigQuery dataset."
    + " Use this to find the `tableId` (the `tableReference.tableId` field) needed by **Get Table Schema**, **Get Table Data** and **Insert Rows**, and to find table names to use in the `FROM` clause of **Execute SQL Query**."
    + " Use **List Datasets** first if you don't know the dataset ID."
    + " Each entry has a `type` such as `TABLE`, `VIEW`, `MATERIALIZED_VIEW` or `EXTERNAL`; **Get Table Data** and **Insert Rows** only work on regular `TABLE` entries."
    + " Returns up to `Max Results` tables per call: if the response includes `nextPageToken`, pass it as `Page Token` to get the next page. `totalItems` is the total number of tables in the dataset."
    + " [See the documentation](https://cloud.google.com/bigquery/docs/reference/rest/v2/tables/list)",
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
    maxResults: {
      propDefinition: [
        app,
        "maxResults",
      ],
    },
    pageToken: {
      propDefinition: [
        app,
        "pageToken",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.listTables({
      $,
      projectId: this.projectId,
      datasetId: this.datasetId,
      params: {
        maxResults: this.maxResults,
        pageToken: this.pageToken,
      },
    });

    const tables = response.tables ?? [];

    $.export("$summary", `Found ${tables.length} ${tables.length === 1
      ? "table"
      : "tables"} in ${this.datasetId}${response.nextPageToken
      ? " (more pages available)"
      : ""}`);

    return {
      tables,
      totalItems: response.totalItems,
      nextPageToken: response.nextPageToken ?? null,
    };
  },
};
