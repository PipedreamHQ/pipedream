import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-update-conversation",
  name: "Update Conversation",
  description: "Marks a conversation read or unread, and opens, resolves or archives it. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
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
    threadStatus: {
      type: "string",
      label: "Thread Status",
      description: "New status.",
      options: [
        {
          label: "Unresolved",
          value: "unresolved",
        },
        {
          label: "Resolved",
          value: "resolved",
        },
        {
          label: "Archived",
          value: "archived",
        },
      ],
      optional: true,
    },
    isSeen: {
      type: "boolean",
      label: "Is Seen",
      description: "true: read. false: unread.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "update_conversation",
      args: {
        threadId: this.threadId,
        threadStatus: this.threadStatus,
        isSeen: this.isSeen,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Update Conversation\"", response));
    return response;
  },
};
