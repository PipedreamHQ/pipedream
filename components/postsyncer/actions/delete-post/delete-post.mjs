import postsyncer from "../../postsyncer.app.mjs";

export default {
  key: "postsyncer-delete-post",
  name: "Delete Post",
  description: "Deletes a post by ID. This action cannot be undone. [See the documentation](https://postsyncer.com/docs/api-reference/posts/delete).",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: true,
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
  },
  async run({ $ }) {
    const response = await this.postsyncer.deletePost({
      $,
      postId: this.postId,
    });
    $.export("$summary", `Deleted post #${this.postId}`);
    return response;
  },
};
