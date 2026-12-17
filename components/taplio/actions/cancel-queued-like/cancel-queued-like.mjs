import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-cancel-queued-like",
  name: "Cancel Queued Like",
  description: "Cancels a like that Taplio has queued but not sent yet. Requires the Growth plan or above. [See the documentation](https://api.taplio.com/#tag/Likes/paths/~1v1~1likes~1{post_urn}~1cancel/post)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: true,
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
      description: "The `post_urn` returned by **Like Post or Comment**",
    },
  },
  async run({ $ }) {
    const { data } = await this.taplio.cancelLike({
      $,
      postUrn: this.postUrn,
    });
    $.export("$summary", `Successfully cancelled the like on ${this.postUrn}`);
    return data;
  },
};
