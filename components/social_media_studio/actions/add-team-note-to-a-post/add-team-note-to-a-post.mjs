import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-add-team-note-to-a-post",
  name: "Add Team Note to a Post",
  description: "Adds an internal team note to a post. The note is not published. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
    content: {
      type: "string",
      label: "Content",
      description: "Note text.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "add_post_comment",
      args: {
        postId: this.postId,
        content: this.content,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Add Team Note to a Post\"", response));
    return response;
  },
};
