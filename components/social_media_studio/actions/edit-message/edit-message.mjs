import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-edit-message",
  name: "Edit Message",
  description: "Edits a sent reply on the platforms that allow it. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      description: "The outgoing message to change (id from \"Find Conversation Messages\")",
    },
    message: {
      type: "string",
      label: "Message",
      description: "New text.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "edit_inbox_message",
      args: {
        threadId: this.threadId,
        messageId: this.messageId,
        message: this.message,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Edit Message\"", response));
    return response;
  },
};
