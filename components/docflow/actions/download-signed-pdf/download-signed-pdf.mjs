import fs from "fs";
import { ConfigurationError } from "@pipedream/platform";
import app from "../../docflow.app.mjs";
import { decryptDocumentBytes } from "../../common/crypto.mjs";

export default {
  key: "docflow-download-signed-pdf",
  name: "Download Signed PDF",
  description: "Decrypt and return the delivered signed PDF. Requires the `document_key` returned by **Send Document for Signature** — DocFlow cannot read the document. Available after delivery and for 7 days after; then the ciphertext is purged by design. [See the documentation](https://getdocflow.eu/#/api)",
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
    documentKey: {
      type: "string",
      label: "Document Key",
      description: "The `document_key` returned by Send Document for Signature.",
      secret: true,
    },
    includeBase64: {
      type: "boolean",
      label: "Include Base64 in Output",
      description: "Also return the PDF as base64 (the file is always written to `/tmp`).",
      default: false,
      optional: true,
    },
    syncDir: {
      type: "dir",
      accessMode: "write",
      sync: true,
    },
  },
  async run({ $ }) {
    const full = await this.app.getProcess($, this.processId);
    const proc = full.proc || {};
    if (!proc.final_cipher_text || !proc.final_cipher_iv) {
      throw new ConfigurationError(
        `Signed PDF not available (status: ${proc.status || "unknown"}). It exists after delivery and for 7 days after; then the ciphertext is purged by design.`,
      );
    }
    const pdfBuffer = decryptDocumentBytes(proc.final_cipher_text, proc.final_cipher_iv, this.documentKey);
    const safeTitle = String(proc.title || "signed").replace(/[^a-zA-Z0-9._-]+/g, "-");
    const filePath = `/tmp/${safeTitle}.pdf`;
    fs.writeFileSync(filePath, pdfBuffer);
    $.export("$summary", `Downloaded signed PDF for ${this.processId} (${pdfBuffer.length} bytes)`);
    const out = {
      process_id: proc.id,
      status: proc.status,
      document_sha256: proc.document_sha256 ?? null,
      file_path: filePath,
      file_name: `${safeTitle}.pdf`,
      size_bytes: pdfBuffer.length,
    };
    if (this.includeBase64) out.pdf_base64 = pdfBuffer.toString("base64");
    return out;
  },
};
