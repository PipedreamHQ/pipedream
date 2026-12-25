import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-update-team-note",
  name: "Update Team Note",
  description: "Changes the text of an internal team note. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
    content: {
      type: "string",
      label: "Content",
      description: "New note text.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "update_post_comment",
      args: {
        commentId: this.commentId,
        content: this.content,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Update Team Note\"", response));
    return response;
  },
};
