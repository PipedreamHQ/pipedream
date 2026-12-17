import app from "../../google_bigquery_oauth.app.mjs";

export default {
  key: "google_bigquery_oauth-list-datasets",
  name: "List Datasets",
  description: "Lists the datasets in a BigQuery project that the connected account can read."
    + " Use this to find the `datasetId` (the `datasetReference.datasetId` field) needed by **List Tables**, **Get Table Schema**, **Get Table Data**, **Insert Rows** and the `Default Dataset ID` of **Execute SQL Query**."
    + " Use **List Projects** first if you don't know the project ID."
    + " Each dataset includes its `location`, which is also the location to use for queries on it."
    + " Hidden datasets are excluded unless `Include Hidden` is `true`."
    + " Returns up to `Max Results` datasets per call: if the response includes `nextPageToken`, pass it as `Page Token` to get the next page."
    + " If `unreachable` is present, datasets in those locations could not be listed."
    + " [See the documentation](https://cloud.google.com/bigquery/docs/reference/rest/v2/datasets/list)",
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
    includeHidden: {
      type: "boolean",
      label: "Include Hidden",
      description: "If `true`, also lists hidden datasets, e.g. `true`. Defaults to `false`.",
      default: false,
      optional: true,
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
    const response = await this.app.listDatasets({
      $,
      projectId: this.projectId,
      params: {
        all: this.includeHidden,
        maxResults: this.maxResults,
        pageToken: this.pageToken,
      },
    });

    const datasets = response.datasets ?? [];

    $.export("$summary", `Found ${datasets.length} ${datasets.length === 1
      ? "dataset"
      : "datasets"} in ${this.projectId}${response.nextPageToken
      ? " (more pages available)"
      : ""}`);

    return {
      datasets,
      nextPageToken: response.nextPageToken ?? null,
      unreachable: response.unreachable ?? [],
    };
  },
};
