import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-get-message",
  name: "Get Message",
  description: "Retrieves a message and its delivery status (`sent`, `delivered`, `read` or `failed`). [See the documentation](https://docs.whatsable.app/api-reference/v1/messages/get-message)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    whatsable,
    messageId: {
      type: "string",
      label: "Message ID",
      description: "The ID of the message, as returned by **Send Message** or **List Messages**.",
    },
  },
  async run({ $ }) {
    const response = await this.whatsable.getMessage({
      $,
      messageId: this.messageId,
    });
    $.export("$summary", `Retrieved message ${this.messageId} (status: ${response.status})`);
    return response;
  },
};
