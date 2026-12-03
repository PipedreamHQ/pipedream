import app from "../../dovetail.app.mjs";

export default {
  key: "dovetail-list-projects",
  name: "List Projects",
  description: "List Dovetail projects, newest first by default, optionally filtered by title or folder."
    + " Use to browse or summarize projects and to find a project ID."
    + " To search research content (highlights, notes, insights) by keyword use **Search Workspace**; for one project's overview use **Get Project**."
    + " Returns one page only (default 100 projects, never auto-paginates): follow `page.next_cursor` via **Start Cursor** while `page.has_more` is true."
    + " Returns `projects` (id, title, author, created_at, folder, url) and `page` (total_count, has_more, next_cursor)."
    + " Example: titleContains=`checkout`, sort=`title:asc`, limit=10 → up to 10 projects with `checkout` in the title, A to Z."
    + " [See the documentation](https://developers.dovetail.com/reference/get_v1-projects)",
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
    titleContains: {
      type: "string",
      label: "Title Contains",
      description: "Only projects whose title contains this text (case-insensitive), e.g. `churn`.",
      optional: true,
    },
    folderId: {
      type: "string",
      label: "Folder ID",
      description: "Only projects in this folder, e.g. `1A2B3C4D5E6F7G8H9I0J1K`. Folder IDs appear in the `folder` field of projects returned by this action.",
      optional: true,
    },
    sort: {
      type: "string",
      label: "Sort",
      description: "Sort order, e.g. `created_at:desc`. Defaults to `created_at:desc`.",
      options: [
        "created_at:asc",
        "created_at:desc",
        "title:asc",
        "title:desc",
      ],
      optional: true,
    },
    limit: {
      propDefinition: [
        app,
        "pageLimit",
      ],
      description: "Maximum number of projects to return, from 1 to 100, e.g. `25`. Defaults to 100.",
    },
    startCursor: {
      propDefinition: [
        app,
        "startCursor",
      ],
    },
  },
  async run({ $ }) {
    const params = {};
    if (this.titleContains) params["filter[title][contains]"] = this.titleContains;
    if (this.folderId) params["filter[folder_id]"] = this.folderId;
    if (this.sort) params.sort = this.sort;
    if (this.limit) params["page[limit]"] = this.limit;
    if (this.startCursor) params["page[start_cursor]"] = this.startCursor;

    const response = await this.app.listProjects({
      $,
      params,
    });
    const projects = response.data ?? [];
    $.export("$summary", `Found ${projects.length} project(s)`);
    return {
      projects,
      page: response.page,
    };
  },
};
