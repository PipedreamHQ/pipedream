import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-mark-team-notes-as-read",
  name: "Mark Team Notes as Read",
  description: "Marks every team note on a post as read for the connected user. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    postId: {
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
      tool: "mark_comments_as_read",
      args: {
        postId: this.postId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Mark Team Notes as Read\"", response));
    return response;
  },
};
