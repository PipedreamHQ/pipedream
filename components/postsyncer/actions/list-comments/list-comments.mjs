import postsyncer from "../../postsyncer.app.mjs";
import { COMMENT_SOURCES } from "../../common/constants.mjs";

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
    },
    source: {
      type: "string",
      label: "Comment Source",
      description: "Which comments to return: `SOCIAL` for social network comments (default), `INTERNAL` for team notes, approval notes, and share-link comments, or `APPROVAL`/`PUBLIC_SHARE` for one kind (e.g. `SOCIAL` or `INTERNAL`).",
      options: COMMENT_SOURCES,
      optional: true,
      default: "SOCIAL",
    },
    perPage: {
      propDefinition: [
        postsyncer,
        "perPage",
      ],
      description: "Number of comments to return per page from 1 to 100 (e.g. `25`).",
      default: 25,
    },
  },
  async run({ $ }) {
    const response = await this.postsyncer.listComments({
      $,
      params: {
        post_id: this.postId,
        source: this.source,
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
