import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-retry-failed-post",
  name: "Retry Failed Post",
  description: "Publishes a failed post again. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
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
      tool: "retry_post",
      args: {
        id: this.id,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Retry Failed Post\"", response));
    return response;
  },
};
