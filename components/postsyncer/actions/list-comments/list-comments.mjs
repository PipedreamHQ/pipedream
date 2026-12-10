import postsyncer from "../../postsyncer.app.mjs";

export default {
  key: "postsyncer-list-comments",
  name: "List Comments",
  description: "Lists social comments and team notes on a post (`data[].id` values can be passed as `parentCommentId` in **Create or Reply to Comment**). [See the documentation](https://postsyncer.com/docs/api-reference/comments/list).",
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
      optional: true,
    },
    perPage: {
      type: "integer",
      label: "Limit",
      description: "Number of comments to return per page (e.g. `25`).",
      optional: true,
      default: 25,
      min: 1,
      max: 100,
    },
  },
  async run({ $ }) {
    const response = await this.postsyncer.listComments({
      $,
      params: {
        workspace_id: this.workspaceId,
        post_id: this.postId,
        per_page: this.perPage,
      },
    });
    const count = response?.data?.length ?? 0;
    $.export("$summary", `Found ${count} comment${count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
