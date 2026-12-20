import highlevel_oauth from "../../highlevel_oauth.app.mjs";

export default {
  key: "highlevel_oauth-list-workflow-id-options",
  name: "List Workflow ID Options",
  description: "Retrieves available options for the Workflow ID field. Each option's `value` is a workflow ID and its `label` is the workflow name. [See the documentation](https://marketplace.gohighlevel.com/docs/ghl/workflows/get-workflow)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    highlevel_oauth,
  },
  async run({ $ }) {
    const options = await highlevel_oauth.propDefinitions.workflowId.options
      .call(this.highlevel_oauth, {});
    $.export("$summary", `Successfully retrieved ${options.length} option${
      options.length === 1
        ? ""
        : "s"
    }`);
    return options;
  },
};
