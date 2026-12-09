import helmate from "../../helmate.app.mjs";

export default {
  key: "helmate-list-projects",
  name: "List Projects",
  description: "List Helmate projects available to the API key. [See the documentation](https://helmate.ai/en/api).",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    helmate,
  },
  async run({ $ }) {
    const response = await this.helmate.listProjects({
      $,
    });
    const count = response?.projects?.length ?? 0;
    $.export("$summary", `Found ${count} project(s)`);
    return response;
  },
};
