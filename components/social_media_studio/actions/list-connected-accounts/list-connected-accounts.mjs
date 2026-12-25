import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-list-connected-accounts",
  name: "List Connected Accounts",
  description: "Returns the connected social accounts. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "list_accounts",
      args: {},
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"List Connected Accounts\"", response));
    return response;
  },
};
