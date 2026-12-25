import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-tiktok-creator-info",
  name: "Find TikTok Creator Info",
  description: "Returns the privacy levels and the comment, duet and stitch settings TikTok allows. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      description: "TikTok account ID or provider id.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "get_tiktok_creator_info",
      args: {
        accountId: this.accountId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find TikTok Creator Info\"", response));
    return response;
  },
};
