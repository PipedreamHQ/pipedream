import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-hide-or-unhide-a-comment",
  name: "Hide or Unhide a Comment",
  description: "Hides or unhides a comment on the platform. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      description: "The comment (id from \"Find Conversation Messages\")",
    },
    hidden: {
      type: "boolean",
      label: "Hidden",
      description: "true to hide (default), false to show it again.",
      optional: true,
    },
    banAuthor: {
      type: "boolean",
      label: "Ban Author",
      description: "YouTube only: also ban the author from the channel.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "hide_inbox_message",
      args: {
        threadId: this.threadId,
        messageId: this.messageId,
        hidden: this.hidden,
        banAuthor: this.banAuthor,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Hide or Unhide a Comment\"", response));
    return response;
  },
};
