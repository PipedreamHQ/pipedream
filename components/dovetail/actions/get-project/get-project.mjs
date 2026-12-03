import app from "../../dovetail.app.mjs";

export default {
  key: "dovetail-get-project",
  name: "Get Project",
  description: "Get the details of one Dovetail project, including its overview text."
    + " Use when you already have the project ID and need its title, creation date, author, folder or overview."
    + " To find the ID, use **List Projects** first; to search content across the workspace, use **Search Workspace** instead."
    + " Fails if the ID doesn't exist."
    + " Returns the project record: id, title, author, created_at, folder, url and `overview` (markdown)."
    + " Example: projectId=`1A2B3C4D5E6F7G8H9I0J1K` → that project's title, created_at and overview."
    + " [See the documentation](https://developers.dovetail.com/reference/get_v1-projects-project-id)",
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
  },
  async run({ $ }) {
    const response = await this.app.getProject({
      $,
      projectId: this.projectId,
    });
    const project = response.data ?? response;
    $.export("$summary", `Retrieved project ${project.title ?? this.projectId}`);
    return project;
  },
};
