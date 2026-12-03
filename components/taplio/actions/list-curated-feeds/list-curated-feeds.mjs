import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-list-curated-feeds",
  name: "List Curated Feeds",
  description: "Lists the curated influencer feeds available in Taplio, to use with **Find Posts to Comment On**. [See the documentation](https://api.taplio.com/#tag/Engagement/paths/~1v1~1engagement~1feeds/get)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    taplio,
  },
  async run({ $ }) {
    const { data = [] } = await this.taplio.listCuratedFeeds({
      $,
    });
    $.export("$summary", `Found ${data.length} curated feed${data.length === 1
      ? ""
      : "s"}`);
    return data;
  },
};
