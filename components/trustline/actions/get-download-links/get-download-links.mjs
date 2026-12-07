import trustline from "../../trustline.app.mjs";

export default {
  key: "trustline-get-download-links",
  name: "Get Download Links",
  description: "Get 1-hour links to a completed document's signed PDF and audit certificate, or to the original PDF before completion. [See the documentation](https://trustline.app/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    trustline,
    documentId: {
      propDefinition: [
        trustline,
        "documentId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.trustline.getDownloadLinks({
      $,
      documentId: this.documentId.trim(),
    });
    $.export("$summary", response.pdf
      ? "Got links to the signed PDF and audit certificate"
      : "Got a link to the original PDF");
    return response;
  },
};
