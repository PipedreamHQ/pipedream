import app from "../../docflow.app.mjs";

export default {
  key: "docflow-get-evidence",
  name: "Get Evidence Record",
  description: "Return the anchored proof record for a process: document SHA-256, content fingerprint, signers, timestamps and billing state. [See the documentation](https://getdocflow.eu/#/api)",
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
    const proc = full.proc || {};
    $.export("$summary", `Evidence for ${this.processId} (${proc.status || "unknown"})`);
    return {
      process_id: proc.id,
      title: proc.title,
      status: proc.status,
      environment: proc.environment,
      document_sha256: proc.document_sha256 ?? null,
      content_fingerprint: proc.content_fingerprint ?? null,
      signers: proc.signers ?? [],
      created_at: proc.created_at,
      delivered_at: proc.delivered_at ?? null,
      purge_after: proc.purge_after ?? null,
      billing: full.billing ?? null,
      verify_url: "https://getdocflow.eu/trust",
    };
  },
};
