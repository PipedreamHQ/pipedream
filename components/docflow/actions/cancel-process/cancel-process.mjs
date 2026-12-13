import app from "../../docflow.app.mjs";

export default {
  key: "docflow-cancel-process",
  name: "Cancel Process",
  description: "Cancel an in-flight signing process. Ciphertext is wiped immediately; delivered processes cannot be cancelled. [See the documentation](https://getdocflow.eu/#/api)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    app,
    processId: {
      propDefinition: [
        app,
        "processId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.cancelProcess($, this.processId);
    $.export("$summary", `Cancelled process ${this.processId}`);
    return response;
  },
};
