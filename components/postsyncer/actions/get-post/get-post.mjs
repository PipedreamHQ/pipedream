import postsyncer from "../../postsyncer.app.mjs";

export default {
  key: "postsyncer-get-post",
  name: "Get Post",
  description: "Gets a single post and its per-network publishing statuses by ID. [See the documentation](https://postsyncer.com/docs/api-reference/posts/get).",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
    const response = await this.postsyncer.getPost({
      $,
      postId: this.postId,
    });
    $.export("$summary", `Retrieved post #${response.id} (${response.status})`);
    return response;
  },
};
