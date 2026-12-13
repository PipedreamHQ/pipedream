import app from "../../docflow.app.mjs";

export default {
  key: "docflow-get-process-status",
  name: "Get Process Status",
  description: "Get status, signers and hashes of one signing process (metadata; ciphertext fields are stripped). [See the documentation](https://getdocflow.eu/#/api)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
    const full = await this.app.getProcess($, this.processId);
    const proc = { ...(full.proc || full) };
    delete proc.final_cipher_text;
    delete proc.final_cipher_iv;
    delete proc.cipher_text;
    delete proc.cipher_iv;
    $.export("$summary", `Process ${this.processId}: ${proc.status || "unknown"}`);
    return { ...full, proc };
  },
};
