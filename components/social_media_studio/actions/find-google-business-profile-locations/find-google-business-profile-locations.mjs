import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-google-business-profile-locations",
  name: "Find Google Business Profile Locations",
  description: "Returns the locations of a connected Google Business Profile account. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      description: "Google Business Profile account id from \"List Connected Accounts\" (or its provider id)",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "list_gmb_locations",
      args: {
        accountId: this.accountId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Google Business Profile Locations\"", response));
    return response;
  },
};
