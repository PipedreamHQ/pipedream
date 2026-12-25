import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-update-conversations-in-bulk",
  name: "Update Conversations in Bulk",
  description: "Applies one action to several conversations. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    threadIds: {
      propDefinition: [
        socialMediaStudio,
        "threadIds",
      ],
      description: "Conversation ids. Separate several values with commas.",
    },
    action: {
      type: "string",
      label: "Action",
      description: "Action.",
      options: [
        {
          label: "Resolve",
          value: "resolve",
        },
        {
          label: "Unresolve",
          value: "unresolve",
        },
        {
          label: "Archive",
          value: "archive",
        },
        {
          label: "Unarchive",
          value: "unarchive",
        },
        {
          label: "Read",
          value: "read",
        },
        {
          label: "Unread",
          value: "unread",
        },
        {
          label: "Assign",
          value: "assign",
        },
        {
          label: "Pin",
          value: "pin",
        },
        {
          label: "Unpin",
          value: "unpin",
        },
      ],
    },
    assigneeMemberId: {
      propDefinition: [
        socialMediaStudio,
        "memberId",
      ],
      description: "assign only: Team member id (id from \"List Team Members\"), \"me\" for yourself, or null to unassign.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "update_conversations_bulk",
      args: {
        threadIds: this.threadIds,
        action: this.action,
        assigneeMemberId: this.assigneeMemberId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Update Conversations in Bulk\"", response));
    return response;
  },
};
