import app from "../../pipeworx.app.mjs";

export default {
  key: "pipeworx-discover-tools",
  name: "Discover Tools",
  description: "Find Pipeworx data tools that match a task described in plain words. Returns each tool's name, pack, description and input schema. An API key is optional. [See the documentation](https://pipeworx.io/docs)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    task: {
      propDefinition: [
        app,
        "task",
      ],
    },
    limit: {
      propDefinition: [
        app,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.discoverTools({
      $,
      task: this.task,
      limit: this.limit,
    });
    const count = response?.tools?.length ?? 0;
    $.export("$summary", `Found ${count} matching tool${count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
