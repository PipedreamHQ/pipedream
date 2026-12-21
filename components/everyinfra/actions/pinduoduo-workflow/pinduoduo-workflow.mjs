import { PINDUODUO_SCENARIOS } from "../../common/constants.mjs";
import everyinfra from "../../everyinfra.app.mjs";

export default {
  key: "everyinfra-pinduoduo-workflow",
  name: "Run Pinduoduo Sync API",
  description: "Run Pinduoduo sync e-commerce endpoints without cookies: search, shop_products, reviews, 10B subsidy_check, shop_info, or trending_searches. [See the documentation](https://everyinfra.com/en/pinduoduo-api?ref=d1-pd-comp-b1)",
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
      description: "Pinduoduo sync action to execute.",
      options: PINDUODUO_SCENARIOS,
      default: "search",
    },
    keyword: {
      type: "string",
      label: "Keyword",
      description: "Search keyword for `search`.",
      optional: true,
    },
    productId: {
      type: "string",
      label: "Product ID",
      description: "Product ID for `reviews`.",
      optional: true,
    },
    productIds: {
      type: "string[]",
      label: "Product IDs",
      description: "List of product IDs for `subsidy_check`.",
      optional: true,
    },
    shopId: {
      type: "string",
      label: "Shop ID",
      description: "Shop ID for `shop_products` or `shop_info`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const params = {};
    if (this.scenario === "search") {
      params.keyword = this.keyword || "";
    } else if (this.scenario === "reviews") {
      params.product_id = this.productId || "";
    } else if (this.scenario === "subsidy_check") {
      params.product_ids = this.productIds || [];
    } else if (this.scenario === "shop_products" || this.scenario === "shop_info") {
      params.shop_id = this.shopId || "";
    }
    const response = await this.everyinfra.callPlatformData({
      $,
      data: {
        platform: "pinduoduo",
        action: this.scenario,
        params,
      },
    });
    $.export("$summary", `Executed Pinduoduo ${this.scenario}`);
    return response;
  },
};
