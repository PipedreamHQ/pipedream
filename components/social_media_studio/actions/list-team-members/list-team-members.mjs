import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-list-team-members",
  name: "List Team Members",
  description: "Returns the members of the workspace, with the IDs that assignments take. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      tool: "list_team_members",
      args: {},
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"List Team Members\"", response));
    return response;
  },
};
