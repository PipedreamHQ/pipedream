import taplio from "../../taplio.app.mjs";
import constants from "../../common/constants.mjs";

export default {
  key: "taplio-find-posts-to-comment-on",
  name: "Find Posts to Comment On",
  description: "Finds LinkedIn posts worth engaging with: the user's own recent posts, a curated influencer feed or the For You selection. Requires the Growth plan or above. [See the documentation](https://api.taplio.com/#tag/Engagement/paths/~1v1~1engagement~1feed/get)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    taplio,
    source: {
      type: "string",
      label: "Source",
      description: "Where to look. Defaults to the user's own recent posts.",
      optional: true,
      options: constants.ENGAGEMENT_SOURCES,
    },
    feed: {
      propDefinition: [
        taplio,
        "feed",
      ],
    },
    limit: {
      propDefinition: [
        taplio,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const results = [];
    for await (const post of this.taplio.paginate({
      fn: this.taplio.listPostsToComment,
      args: {
        $,
        params: {
          source: this.source,
          feed: this.feed,
          limit: this.limit,
        },
      },
      max: this.limit,
    })) {
      results.push(post);
    }
    $.export("$summary", `Found ${results.length} post${results.length === 1
      ? ""
      : "s"} to comment on`);
    return results;
  },
};
