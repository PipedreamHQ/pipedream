import {
  ConfigurationError, getFileStreamAndMetadata,
} from "@pipedream/platform";
import trustline from "../../trustline.app.mjs";
import { parseSigners } from "../../common/utils.mjs";

async function toBase64(stream) {
  const chunks = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString("base64");
}

export default {
  key: "trustline-send-document-for-signature",
  name: "Send Document for Signature",
  description: "Create a document from text or a PDF and email each signer a signing link. [See the documentation](https://trustline.app/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    trustline,
    title: {
      type: "string",
      label: "Title",
      description: "Shown to signers and in the audit certificate.",
    },
    signers: {
      type: "string[]",
      label: "Signers",
      description: "One entry per signer, written as `Name <email>`, e.g. `Jane Doe <jane@example.com>`.",
    },
    text: {
      type: "string",
      label: "Document Text",
      description: "Plain text. Trustline turns it into a PDF with a signature and date line per signer. Provide this or **PDF File**.",
      optional: true,
    },
    pdf: {
      type: "string",
      label: "PDF File",
      description: "A PDF up to 20 MB: a URL or a path in `/tmp` (e.g. `/tmp/contract.pdf`). Provide this or **Document Text**.",
      format: "file-ref",
      optional: true,
    },
    sequential: {
      type: "boolean",
      label: "Sign in Order",
      description: "Invite signers one at a time in the order listed. Off invites everyone at once.",
      optional: true,
      default: false,
    },
    message: {
      type: "string",
      label: "Message to Signers",
      description: "Shown to signers in the invitation email.",
      optional: true,
    },
    expiresInDays: {
      type: "integer",
      label: "Expires In (Days)",
      description: "Days until the signing links expire, from 1 to 365.",
      min: 1,
      max: 365,
      optional: true,
    },
    draft: {
      type: "boolean",
      label: "Save as Draft",
      description: "Save a draft instead of emailing the signers now.",
      optional: true,
      default: false,
    },
    syncDir: {
      type: "dir",
      accessMode: "read",
      sync: true,
      optional: true,
    },
  },
  async run({ $ }) {
    const hasText = Boolean(this.text?.trim());
    if (hasText === Boolean(this.pdf)) {
      throw new ConfigurationError("Provide either **Document Text** or a **PDF File**, not both.");
    }
    let signers;
    try {
      signers = parseSigners(this.signers, this.sequential);
    } catch (e) {
      throw new ConfigurationError(e.message);
    }
    if (!signers.length) throw new ConfigurationError("Add at least one signer.");
    const data = {
      title: this.title,
      signers,
      send: !this.draft,
    };
    if (hasText) data.text = this.text;
    if (this.pdf) {
      const { stream } = await getFileStreamAndMetadata(this.pdf);
      data.pdf = await toBase64(stream);
    }
    if (this.message) data.message = this.message;
    if (this.expiresInDays) data.expiresInDays = this.expiresInDays;
    const response = await this.trustline.createDocument({
      $,
      data,
    });
    $.export("$summary", `${this.draft
      ? "Saved draft"
      : "Sent"} document ${response.id} to ${signers.length} signer${signers.length === 1
      ? ""
      : "s"}`);
    return response;
  },
};
