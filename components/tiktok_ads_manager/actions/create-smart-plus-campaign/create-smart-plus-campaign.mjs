import app from "../../tiktok_ads_manager.app.mjs";
import { generateRequestId } from "../../common/utils.mjs";

export default {
  key: "tiktok_ads_manager-create-smart-plus-campaign",
  name: "Create Smart+ Campaign",
  description:
    "Create an Upgraded Smart+ campaign for website sales (`WEB_CONVERSIONS`), app installs (`APP_PROMOTION`) or lead generation (`LEAD_GENERATION`)."
    + " Use this for those objectives. Use **Create or Update Campaign** for reach, traffic, video views and engagement."
    + " The budget is set on the campaign (campaign budget optimization)."
    + " Next, call **Create Smart+ Ad Group**."
    + " [See the documentation](https://business-api.tiktok.com/portal/docs/create-an-upgraded-smart-campaign/v1.3)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    app,
    advertiserId: {
      propDefinition: [
        app,
        "advertiserId",
      ],
    },
    campaignName: {
      propDefinition: [
        app,
        "campaignName",
      ],
      description: "Up to 512 characters, no emoji. Example: `Spring Sale`.",
    },
    objectiveType: {
      propDefinition: [
        app,
        "objectiveType",
      ],
      description: "`WEB_CONVERSIONS` is for website sales, `APP_PROMOTION` for app installs, `LEAD_GENERATION` for leads. Example: `WEB_CONVERSIONS`.",
      options: [
        "WEB_CONVERSIONS",
        "APP_PROMOTION",
        "LEAD_GENERATION",
      ],
    },
    budget: {
      propDefinition: [
        app,
        "budget",
      ],
      description: "Campaign budget in the account's currency. Example: `50.00`.",
    },
    budgetMode: {
      propDefinition: [
        app,
        "budgetMode",
      ],
      description: "Daily average over a week (default), fixed daily, or lifetime. `BUDGET_MODE_DAY` and `BUDGET_MODE_TOTAL` require an end time on each ad group. Example: `BUDGET_MODE_DYNAMIC_DAILY_BUDGET`.",
      options: [
        "BUDGET_MODE_DYNAMIC_DAILY_BUDGET",
        "BUDGET_MODE_DAY",
        "BUDGET_MODE_TOTAL",
      ],
      optional: true,
      default: "BUDGET_MODE_DYNAMIC_DAILY_BUDGET",
    },
    specialIndustries: {
      type: "string[]",
      label: "Special Ad Categories",
      description: "Set if the ad is about housing, employment or credit (US and Canada advertisers). Example: `[\"HOUSING\"]`.",
      options: [
        "HOUSING",
        "EMPLOYMENT",
        "CREDIT",
      ],
      optional: true,
    },
    operationStatus: {
      propDefinition: [
        app,
        "operationStatus",
      ],
      description: "`DISABLE` (default) creates it paused. `ENABLE` makes it live and it can start spending. Example: `DISABLE`.",
      default: "DISABLE",
    },
  },
  async run({ $ }) {
    const response = await this.app.createSmartPlusCampaign({
      $,
      data: {
        advertiser_id: this.advertiserId,
        request_id: generateRequestId(),
        campaign_name: this.campaignName,
        objective_type: this.objectiveType,
        sales_destination: this.objectiveType === "WEB_CONVERSIONS"
          ? "WEBSITE"
          : undefined,
        app_promotion_type: this.objectiveType === "APP_PROMOTION"
          ? "APP_INSTALL"
          : undefined,
        budget_optimize_on: true,
        budget_mode: this.budgetMode || "BUDGET_MODE_DYNAMIC_DAILY_BUDGET",
        budget: parseFloat(this.budget),
        special_industries: this.specialIndustries,
        operation_status: this.operationStatus || "DISABLE",
      },
    });
    $.export("$summary", `Created Smart+ campaign ${response.data?.campaign_id}: ${this.campaignName}`);
    return response;
  },
};
