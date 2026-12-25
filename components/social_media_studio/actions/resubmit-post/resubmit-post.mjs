import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-resubmit-post",
  name: "Resubmit Post",
  description: "Sends a rejected post back for review. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    id: {
      propDefinition: [
        socialMediaStudio,
        "postId",
      ],
      description: "Post ID.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "resubmit_post",
      args: {
        id: this.id,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Resubmit Post\"", response));
    return response;
  },
};
