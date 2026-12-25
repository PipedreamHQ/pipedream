import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-delete-message",
  name: "Delete Message",
  description: "Deletes a message or comment on the platform. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      description: "Conversation id (id from \"Find Conversations\" or \"Find Messages by Text\")",
    },
    messageId: {
      type: "string",
      label: "Message ID",
      description: "Message id (id of a message from \"Find Conversation Messages\")",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "delete_inbox_message",
      args: {
        threadId: this.threadId,
        messageId: this.messageId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Delete Message\"", response));
    return response;
  },
};
