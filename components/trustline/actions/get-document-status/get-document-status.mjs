import trustline from "../../trustline.app.mjs";

export default {
  key: "trustline-get-document-status",
  name: "Get Document Status",
  description: "Get a document's status and each signer's status. [See the documentation](https://trustline.app/docs/api)",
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
    const response = await this.trustline.getDocument({
      $,
      documentId: this.documentId.trim(),
    });
    $.export("$summary", `Document ${response.id} is ${response.status}`);
    return response;
  },
};
