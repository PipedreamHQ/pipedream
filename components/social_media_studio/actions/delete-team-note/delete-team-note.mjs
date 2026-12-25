import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-delete-team-note",
  name: "Delete Team Note",
  description: "Deletes an internal team note. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    commentId: {
      type: "string",
      label: "Comment ID",
      description: "Note id (id from \"Find Team Notes on a Post\")",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "delete_post_comment",
      args: {
        commentId: this.commentId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Delete Team Note\"", response));
    return response;
  },
};
