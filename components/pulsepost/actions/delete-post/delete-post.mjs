import pulsepost from "../../pulsepost.app.mjs";

export default {
  key: "pulsepost-delete-post",
  name: "Delete Post",
  description: "Delete a draft or scheduled post. [See the documentation](https://nindzia.com/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    pulsepost,
    postId: {
      type: "string",
      label: "Post ID",
      description: "The post ID from **Create Post**, **List Posts** or the **New Post** source",
    },
    idType: {
      type: "string",
      label: "ID Type",
      description: "Delete a single post, or every post in a group (classic API keys only)",
      options: [
        {
          label: "Post ID",
          value: "post",
        },
        {
          label: "Group ID",
          value: "group",
        },
      ],
      optional: true,
      default: "post",
    },
  },
  async run({ $ }) {
    const postId = String(this.postId).trim();
    const byGroup = this.idType === "group";
    const response = await this.pulsepost.deletePost({
      $,
      postId,
      byGroup,
    });
    $.export("$summary", `Successfully deleted ${byGroup
      ? "group"
      : "post"} ${postId}`);
    return {
      id: postId,
      deleted: true,
      id_type: byGroup
        ? "group"
        : "post",
      response,
    };
  },
};
