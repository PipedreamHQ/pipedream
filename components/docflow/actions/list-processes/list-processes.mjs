import app from "../../docflow.app.mjs";

export default {
  key: "docflow-list-processes",
  name: "List Processes",
  description: "List signing processes for this API key's environment (metadata only). [See the documentation](https://getdocflow.eu/#/api)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
  },
  async run({ $ }) {
    const response = await this.app.listProcesses($);
    const count = Array.isArray(response) ? response.length : (response.processes || []).length;
    $.export("$summary", `Listed ${count} process(es)`);
    return response;
  },
};
