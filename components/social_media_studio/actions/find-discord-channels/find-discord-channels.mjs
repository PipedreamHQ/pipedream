import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-discord-channels",
  name: "Find Discord Channels",
  description: "Returns the channels a connected Discord bot can post to. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      description: "Discord account ID or provider id.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "list_discord_channels",
      args: {
        accountId: this.accountId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Discord Channels\"", response));
    return response;
  },
};
