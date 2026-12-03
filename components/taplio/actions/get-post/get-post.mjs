import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-get-post",
  name: "Get Post",
  description: "Gets a scheduled or published Taplio post by its ID. [See the documentation](https://api.taplio.com/#tag/Posts/paths/~1v1~1posts~1{id}/get)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    taplio,
    postId: {
      type: "string",
      label: "Post ID",
      description: "The ID of a scheduled post, such as `01a2132c-276e-726e-96f8-7a908c5cd513` (the `id` returned by **Schedule Post** or emitted by **New Scheduled Post**), or the URN of a published post, such as `urn:li:activity:7361375991576829952` (the `id` emitted by **New Published Post**)",
    },
  },
  async run({ $ }) {
    const { data } = await this.taplio.getPost({
      $,
      postId: this.postId,
    });
    $.export("$summary", `Successfully retrieved post ${this.postId}`);
    return data;
  },
};
