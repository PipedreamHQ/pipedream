import wayvz from "../../wayvz.app.mjs";

export default {
  key: "wayvz-get-message-status",
  name: "Get Message Status",
  description: "Get the delivery status and details of a sent message. [See the documentation](https://api.wayvzgroup.com/docs)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    wayvz,
    messageId: {
      propDefinition: [
        wayvz,
        "messageId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.wayvz.getMessage({
      $,
      messageId: this.messageId,
    });
    const status = response?.status?.groupName;
    $.export("$summary", `Successfully retrieved message ${this.messageId}${status
      ? ` (${status})`
      : ""}`);
    return response;
  },
};
