import app from "../../google_bigquery_oauth.app.mjs";

export default {
  key: "google_bigquery_oauth-list-projects",
  name: "List Projects",
  description: "Lists the Google Cloud projects the connected account can access in BigQuery."
    + " Use this first to find the `projectId` that the other BigQuery tools require; read it from the `projectReference.projectId` field of each project."
    + " Use **List Datasets** next to see what a project contains."
    + " Returns up to `Max Results` projects per call: if the response includes `nextPageToken`, pass it as `Page Token` to get the next page."
    + " [See the documentation](https://cloud.google.com/bigquery/docs/reference/rest/v2/projects/list)",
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
    const response = await this.app.listProjects({
      $,
      params: {
        maxResults: this.maxResults,
        pageToken: this.pageToken,
      },
    });

    const projects = response.projects ?? [];

    $.export("$summary", `Found ${projects.length} ${projects.length === 1
      ? "project"
      : "projects"}${response.nextPageToken
      ? " (more pages available)"
      : ""}`);

    return {
      projects,
      nextPageToken: response.nextPageToken ?? null,
    };
  },
};
