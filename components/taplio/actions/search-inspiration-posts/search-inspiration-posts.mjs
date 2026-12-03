import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-search-inspiration-posts",
  name: "Search Inspiration Posts",
  description: "Searches high-performing LinkedIn posts in the Taplio inspiration library. Each search counts toward the daily allowance (50 on Starter and the trial, 150 on Growth, 300 on Pro). [See the documentation](https://api.taplio.com/#tag/Inspirations/paths/~1v1~1inspirations/get)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    taplio,
    query: {
      type: "string",
      label: "Keywords",
      description: "The keywords to search for",
    },
    lang: {
      type: "string",
      label: "Language",
      description: "A language code such as `en` or `fr`",
      optional: true,
    },
    minLikes: {
      type: "integer",
      label: "Minimum Likes",
      description: "Only return posts with at least this many likes",
      optional: true,
      min: 0,
    },
    limit: {
      propDefinition: [
        taplio,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const { data = [] } = await this.taplio.searchInspirations({
      $,
      params: {
        query: this.query,
        lang: this.lang,
        min_likes: this.minLikes,
        limit: this.limit,
      },
    });
    $.export("$summary", `Found ${data.length} inspiration post${data.length === 1
      ? ""
      : "s"}`);
    return data;
  },
};
