import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-reply-to-a-conversation",
  name: "Reply to a Conversation",
  description: "Sends a reply in a conversation or below a comment. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
    message: {
      type: "string",
      label: "Message",
      description: "Reply text.",
    },
    replyToMessageId: {
      type: "string",
      label: "Reply to Message ID",
      description: "Comments and mentions: the message (id from \"Find Conversation Messages\") to answer. Default: the person's newest comment.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "reply_to_conversation",
      args: {
        threadId: this.threadId,
        message: this.message,
        replyToMessageId: this.replyToMessageId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Reply to a Conversation\"", response));
    return response;
  },
};
