import usenadia from "../../usenadia.app.mjs";

export default {
  key: "usenadia-get-post-analytics",
  name: "Get Post Analytics",
  description: "Get the metrics of one published post (views, likes, comments...), read live from the platform. [See the documentation](https://usenadia.com/docs/public-api/analytics/overview#live-post-metrics)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    usenadia,
    channelId: {
      propDefinition: [
        usenadia,
        "channelId",
      ],
      description: "Only list the posts of this channel",
      optional: true,
    },
    postId: {
      propDefinition: [
        usenadia,
        "postId",
        (c) => ({
          channelId: c.channelId,
        }),
      ],
    },
    days: {
      propDefinition: [
        usenadia,
        "days",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.usenadia.getPostAnalytics({
      $,
      postId: this.postId,
      params: {
        date: this.days ?? 30,
      },
    });
    if (response?.missing) {
      $.export("$summary", "The post was published, but the platform returned no post ID: no metrics can be read");
    } else if (Array.isArray(response) && !response.length) {
      $.export("$summary", "No metrics: the post is not published yet, or the platform has no per-post metrics");
    } else {
      $.export("$summary", `Successfully retrieved the metrics of post ${this.postId}`);
    }
    return response;
  },
};
