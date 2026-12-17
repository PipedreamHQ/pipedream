import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-like-post-or-comment",
  name: "Like Post or Comment",
  description: "Queues a like on a LinkedIn post or comment. Taplio sends it shortly after; it can be cancelled until then. Requires the Growth plan or above. [See the documentation](https://api.taplio.com/#tag/Likes/paths/~1v1~1likes/post)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    taplio,
    postUrn: {
      propDefinition: [
        taplio,
        "postUrn",
      ],
      label: "Post URL or URN",
      description: "The post URL (`linkedin.com` or `lnkd.in`) or its URN, such as `urn:li:activity:7361375991576829952`. Use the `post_urn` returned by **Find Posts to Comment On**, or the `comment_urn` returned by **Find Comments to Reply To** to like a comment.",
    },
  },
  async run({ $ }) {
    const { data } = await this.taplio.likePost({
      $,
      data: {
        post_urn: this.postUrn.trim(),
      },
    });
    $.export("$summary", `Successfully queued a like on ${data?.post_urn ?? this.postUrn}`);
    return data;
  },
};
