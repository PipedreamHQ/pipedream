import { XIAOHONGSHU_SCENARIOS } from "../../common/constants.mjs";
import everyinfra from "../../everyinfra.app.mjs";

export default {
  key: "everyinfra-xiaohongshu-workflow",
  name: "Run Xiaohongshu (RedNote) Sync API",
  description: "Run high-demand Xiaohongshu (RedNote) sync endpoints without cookies: search, comments_batch, Pugongying pgy_content_square, product_search, search_users, or reviews. [See the documentation](https://everyinfra.com/en/xiaohongshu-api?ref=d1-pd-comp-b1)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    everyinfra,
    scenario: {
      type: "string",
      label: "Scenario",
      description: "Xiaohongshu sync action to execute.",
      options: XIAOHONGSHU_SCENARIOS,
      default: "search",
    },
    keyword: {
      type: "string",
      label: "Keyword",
      description: "Search keyword for `search`, `pgy_content_square`, `product_search`, or `search_users`.",
      optional: true,
    },
    urls: {
      type: "string[]",
      label: "Note URLs",
      description: "List of public Xiaohongshu note URLs for `comments_batch`.",
      optional: true,
    },
    productId: {
      type: "string",
      label: "Product ID",
      description: "Xiaohongshu product ID for `reviews`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const params = {};
    if (this.scenario === "comments_batch") {
      params.urls = this.urls || [];
    } else if (this.scenario === "reviews") {
      params.product_id = this.productId || "";
    } else {
      params.keyword = this.keyword || "";
    }
    const response = await this.everyinfra.callPlatformData({
      $,
      data: {
        platform: "xiaohongshu",
        action: this.scenario,
        params,
      },
    });
    $.export("$summary", `Executed Xiaohongshu ${this.scenario}`);
    return response;
  },
};
