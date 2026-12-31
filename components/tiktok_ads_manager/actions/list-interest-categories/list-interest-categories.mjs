import app from "../../tiktok_ads_manager.app.mjs";

export default {
  key: "tiktok_ads_manager-list-interest-categories",
  name: "List Interest Categories",
  description:
    "Find interest category IDs for audience targeting in **Create Smart+ Ad Group** or **Create or Update Ad Group**. Search by name, for example `Beauty`."
    + " [See the documentation](https://business-api.tiktok.com/portal/docs/get-general-interest-categories/v1.3)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    advertiserId: {
      propDefinition: [
        app,
        "advertiserId",
      ],
    },
    query: {
      type: "string",
      label: "Name Contains",
      description: "Case-insensitive filter on the category name. Example: `Beauty`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.app.listInterestCategories({
      $,
      params: {
        advertiser_id: this.advertiserId,
      },
    });
    const query = this.query?.toLowerCase();
    const categories = (response.data?.interest_categories ?? [])
      .filter((category) => !query
        || category.interest_category_name?.toLowerCase().includes(query))
      .map(({
        interest_category_id: interestCategoryId,
        interest_category_name: interestCategoryName,
        level,
      }) => ({
        interest_category_id: interestCategoryId,
        interest_category_name: interestCategoryName,
        level,
      }));
    $.export("$summary", `Found ${categories.length} interest category(ies)`);
    return categories;
  },
};
