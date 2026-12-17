import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-get-like",
  name: "Get Like",
  description: "Gets a like queued through Taplio with its status. Requires the Growth plan or above. [See the documentation](https://api.taplio.com/#tag/Likes/paths/~1v1~1likes~1{post_urn}/get)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
    const { data } = await this.taplio.getLike({
      $,
      postUrn: this.postUrn,
    });
    $.export("$summary", `Successfully retrieved the like on ${this.postUrn} (${data?.status})`);
    return data;
  },
};
