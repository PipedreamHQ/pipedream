import postsyncer from "../../postsyncer.app.mjs";

export default {
  key: "postsyncer-reply-to-comment",
  name: "Create or Reply to Comment",
  description: "Replies publicly to a social comment (when Parent Comment ID is set) or adds an internal team note on a post. [See the documentation](https://postsyncer.com/docs/api-reference/comments/create).",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    postsyncer,
    workspaceId: {
      propDefinition: [
        postsyncer,
        "workspaceId",
      ],
      optional: true,
    },
    postId: {
      propDefinition: [
        postsyncer,
        "postId",
        (c) => ({
          workspaceId: c.workspaceId,
        }),
      ],
    },
    content: {
      type: "string",
      label: "Comment Text",
      description: "The text of the reply or team note (e.g. `Thanks for stopping by!`).",
    },
    parentCommentId: {
      type: "integer",
      label: "Parent Comment ID",
      description: "Optional `data[].id` returned by **List Comments** for the same post (e.g. `700`). Public replies require a parent comment with `source: \"SOCIAL\"`; leave blank for an internal team note.",
      optional: true,
    },
  },
  async run({ $ }) {
    const data = {
      post_id: Number(this.postId),
      content: this.content,
    };
    if (this.parentCommentId) {
      data.parent_comment_id = Number(this.parentCommentId);
    }

    const response = await this.postsyncer.createComment({
      $,
      data,
    });
    const comment = response?.data ?? response;
    $.export("$summary", `Posted comment #${comment.id} on post #${this.postId}`);
    return comment;
  },
};
