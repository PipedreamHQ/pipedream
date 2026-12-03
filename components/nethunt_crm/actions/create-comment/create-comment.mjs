import nethuntCrm from "../../nethunt_crm.app.mjs";

export default {
  key: "nethunt_crm-create-comment",
  name: "Create Comment",
  description: "Create a new record comment. [See legacy docs](https://nethunt.com/integration-api#create-comment) and [v2 docs](https://nethunt.com/api/v2/docs#tag/timeline/POST/api/v2/folders/{folderId}/records/{recordId}/timeline/comments)",
  version: "0.0.3",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    nethuntCrm,
    folderId: {
      propDefinition: [
        nethuntCrm,
        "folderId",
      ],
    },
    recordId: {
      propDefinition: [
        nethuntCrm,
        "recordId",
        (c) => ({
          folderId: c.folderId,
        }),
      ],
    },
    text: {
      type: "string",
      label: "Text",
      description: "The text of the comment",
    },
  },
  async run({ $ }) {
    const response = await this.nethuntCrm.createComment({
      $,
      folderId: this.folderId,
      recordId: this.recordId,
      data: {
        text: this.text,
      },
    });
    $.export("$summary", "New comment created successfully");
    return response;
  },
};
