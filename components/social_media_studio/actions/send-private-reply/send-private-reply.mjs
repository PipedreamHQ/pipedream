import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-send-private-reply",
  name: "Send Private Reply",
  description: "Answers a public Facebook or Instagram comment with a direct message. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    threadId: {
      propDefinition: [
        socialMediaStudio,
        "threadId",
      ],
      description: "The comment conversation id.",
    },
    messageId: {
      type: "string",
      label: "Message ID",
      description: "The comment's message id (an incoming message from \"Find Conversation Messages\")",
    },
    message: {
      type: "string",
      label: "Message",
      description: "The direct message text.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "send_private_reply",
      args: {
        threadId: this.threadId,
        messageId: this.messageId,
        message: this.message,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Send Private Reply\"", response));
    return response;
  },
};
