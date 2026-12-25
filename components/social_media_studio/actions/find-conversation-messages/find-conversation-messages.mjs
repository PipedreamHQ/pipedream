import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-conversation-messages",
  name: "Find Conversation Messages",
  description: "Returns the messages or comments of a conversation, newest first. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
    limit: {
      type: "integer",
      label: "Limit",
      description: "Messages to return (default 30)",
      optional: true,
    },
    before: {
      type: "string",
      label: "Before",
      description: "nextBefore of the previous answer: the messages older than that one.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "get_messages",
      args: {
        threadId: this.threadId,
        limit: this.limit,
        before: this.before,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Conversation Messages\"", response));
    return response;
  },
};
