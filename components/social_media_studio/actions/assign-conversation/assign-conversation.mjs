import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-assign-conversation",
  name: "Assign Conversation",
  description: "Assigns a conversation to a team member, or removes the assignment. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
    assigneeMemberId: {
      propDefinition: [
        socialMediaStudio,
        "memberId",
      ],
      description: "Team member id (id from \"List Team Members\"), \"me\" for yourself, or null to unassign.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "assign_conversation",
      args: {
        threadId: this.threadId,
        assigneeMemberId: this.assigneeMemberId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Assign Conversation\"", response));
    return response;
  },
};
