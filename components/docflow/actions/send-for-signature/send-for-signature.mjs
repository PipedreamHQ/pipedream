import fs from "fs";
import { randomUUID } from "crypto";
import { ConfigurationError } from "@pipedream/platform";
import app from "../../docflow.app.mjs";
import {
  countPdfPages, defaultSignatureFields, encryptDocumentPayload, withKeyFragment,
} from "../../common/crypto.mjs";

export default {
  key: "docflow-send-for-signature",
  name: "Send Document for Signature",
  description: "Encrypt a PDF locally and send it for e-signature. DocFlow only ever receives ciphertext; documents are purged 7 days after delivery. Returns per-signer signing links (key already in the fragment) plus the `document_key` your workflow must store to decrypt the signed PDF later. [See the documentation](https://getdocflow.eu/#/api)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    app,
    title: {
      type: "string",
      label: "Title",
      description: "Document title shown to signers, e.g. `NDA — Acme`.",
    },
    filePath: {
      type: "string",
      label: "PDF File Path",
      description: "Path to a PDF in `/tmp` from a previous step. Provide this OR **PDF (Base64)**.",
      optional: true,
    },
    pdfBase64: {
      type: "string",
      label: "PDF (Base64)",
      description: "Base64-encoded PDF bytes. Provide this OR **PDF File Path**.",
      optional: true,
    },
    fileName: {
      type: "string",
      label: "File Name",
      description: "Original file name. Defaults to the file path's name or `document.pdf`.",
      optional: true,
    },
    signers: {
      type: "string",
      label: "Signers (JSON)",
      description: "JSON array of participants in signing order (1-25). Each item: name plus email or phone (international format); optional role signer (default), approver, or copy.",
    },
    signingMode: {
      type: "string",
      label: "Signing Mode",
      description: "Sequential = one at a time, in order. Parallel = any order.",
      options: [
        "sequential",
        "parallel",
      ],
      default: "sequential",
      optional: true,
    },
    language: {
      type: "string",
      label: "Signing Page Language",
      options: [
        "en",
        "pt",
        "es",
      ],
      default: "en",
      optional: true,
    },
    message: {
      type: "string",
      label: "Message",
      description: "General note shown to every participant.",
      optional: true,
    },
    expiresAt: {
      type: "string",
      label: "Expires At (ISO 8601)",
      description: "Deadline; signing links stop working after it.",
      optional: true,
    },
    addSignatureFields: {
      type: "boolean",
      label: "Add Signature Fields",
      description: "Place a signature and date field for each signer at the bottom of the last page.",
      default: true,
      optional: true,
    },
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description: "One UUID per logical send. Retrying with the same key returns the original process instead of double-sending. Leave empty to generate one per execution.",
      optional: true,
    },
    syncDir: {
      type: "dir",
      accessMode: "read",
      sync: true,
    },
  },
  async run({ $ }) {
    let signers;
    try {
      signers = JSON.parse(this.signers);
    } catch {
      throw new ConfigurationError("Signers must be a valid JSON array");
    }
    if (!Array.isArray(signers) || signers.length === 0) {
      throw new ConfigurationError("At least one signer is required");
    }
    let pdfBuffer;
    if (this.filePath) {
      pdfBuffer = fs.readFileSync(this.filePath);
    } else if (this.pdfBase64) {
      pdfBuffer = Buffer.from(this.pdfBase64, "base64");
    } else {
      throw new ConfigurationError("Provide either PDF File Path or PDF (Base64)");
    }
    if (pdfBuffer.subarray(0, 4).toString("latin1") !== "%PDF") {
      throw new ConfigurationError("The document does not look like a PDF (missing %PDF header)");
    }
    const fileName = this.fileName
      || (this.filePath ? this.filePath.split("/").pop() : "document.pdf");
    const payload = {
      kind: "pdf",
      fileName,
      dataB64: pdfBuffer.toString("base64"),
    };
    if (this.addSignatureFields !== false) {
      payload.fields = defaultSignatureFields(signers, countPdfPages(pdfBuffer));
    }
    const encrypted = encryptDocumentPayload(JSON.stringify(payload));
    const idempotencyKey = this.idempotencyKey || randomUUID();
    const body = {
      title: this.title,
      source_type: "upload",
      file_name: fileName,
      cipher_text: encrypted.cipherText,
      cipher_iv: encrypted.cipherIv,
      key_check: encrypted.keyCheck,
      signers,
      signing_mode: this.signingMode || "sequential",
      language: this.language || "en",
    };
    if (this.message) body.message = this.message;
    if (this.expiresAt) body.expires_at = this.expiresAt;
    const response = await this.app.createProcess($, body, idempotencyKey);
    // Append the decryption key to each signing link fragment and return it
    // so the workflow can store it. It never goes to DocFlow.
    const links = response.links || [];
    for (const link of links) {
      if (link && typeof link.url === "string") {
        link.url = withKeyFragment(link.url, encrypted.keyB64Url);
      }
    }
    $.export("$summary", `Sent "${this.title}" for signature to ${signers.length} participant(s)`);
    return {
      ...response,
      document_key: encrypted.keyB64Url,
      idempotency_key: idempotencyKey,
      _note: "Store document_key: it decrypts the signed PDF and DocFlow does not have it. Signing links already carry it in the fragment.",
    };
  },
};
