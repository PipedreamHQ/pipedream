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
  ai: "optimized",
  props: {
    pulsepost,
    postId: {
      type: "string",
      label: "Post ID",
      description: "The ID to delete. For ID Type `post`, use the `id` field from **Create Post**, **List Posts** or the **New Post** source; for ID Type `group`, use the `group` field from **List Posts**. Example: `cmexample0000000000000001`",
    },
    idType: {
      type: "string",
      label: "ID Type",
      description: "Delete a single post, or every post in a group (classic API keys only). Example: `post`",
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
