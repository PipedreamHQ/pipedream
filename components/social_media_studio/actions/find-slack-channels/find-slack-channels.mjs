import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-slack-channels",
  name: "Find Slack Channels",
  description: "Returns the channels of a connected Slack workspace. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    accountId: {
      propDefinition: [
        socialMediaStudio,
        "accountId",
      ],
      description: "Slack account ID or provider id.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "list_slack_channels",
      args: {
        accountId: this.accountId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Slack Channels\"", response));
    return response;
  },
};
