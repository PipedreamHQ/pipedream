import app from "../../google_chat.app.mjs";

export default {
  key: "google_chat-get-message",
  name: "Get Message",
  description: "Returns details about one message in a Google Chat space: its text, sender, creation time and thread. Use it when you already have a message ID and need that one message. To browse or search recent messages in a space, use **List Messages** instead, which also returns the IDs this action needs. Example: spaceId=`AAAAabc123`, messageId=`abc123.def456` → the message with its `name`, `text`, `sender` and `createTime`. [See the documentation](https://developers.google.com/chat/api/reference/rest/v1/spaces.messages/get)",
  version: "0.0.5",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    app,
    spaceId: {
      propDefinition: [
        app,
        "spaceId",
      ],
    },
    messageId: {
      propDefinition: [
        app,
        "messageId",
        (c) => ({
          spaceId: c.spaceId,
        }),
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.getMessage({
      $,
      spaceId: this.spaceId,
      messageId: this.messageId,
    });
    $.export("$summary", `Successfully fetched message "${response.name}"`);
    return response;
  },
};
