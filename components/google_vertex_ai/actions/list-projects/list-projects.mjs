import app from "../../google_vertex_ai.app.mjs";

export default {
  key: "google_vertex_ai-list-projects",
  name: "List Projects",
  description: "List the Google Cloud projects the connected account can access. Use this to find a valid `Project ID` for the other Google Vertex AI actions (e.g. **Generate Video from Text**). Returns each project's `projectId`, `name`, and `lifecycleState`; only projects with Vertex AI enabled can be used. Requires the `cloud-platform` scope. [See the documentation](https://cloud.google.com/resource-manager/reference/rest/v1/projects/list)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    app,
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "Maximum number of projects to return, e.g. `50`. All pages are fetched until this limit is reached.",
      default: 100,
      min: 1,
      optional: true,
    },
  },
  async run({ $ }) {
    const projects = [];
    let pageToken;

    do {
      const response = await this.app.listProjects({
        $,
        params: {
          pageSize: Math.min(this.maxResults - projects.length, 100),
          pageToken,
        },
      });
      projects.push(...(response.projects || []));
      pageToken = response.nextPageToken;
    } while (pageToken && projects.length < this.maxResults);

    $.export("$summary", `Found ${projects.length} project${projects.length === 1
      ? ""
      : "s"}`);
    return projects;
  },
};
