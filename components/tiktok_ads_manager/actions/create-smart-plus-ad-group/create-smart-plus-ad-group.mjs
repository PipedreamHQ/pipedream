import { ConfigurationError } from "@pipedream/platform";
import app from "../../tiktok_ads_manager.app.mjs";
import { generateRequestId } from "../../common/utils.mjs";

export default {
  key: "tiktok_ads_manager-create-smart-plus-ad-group",
  name: "Create Smart+ Ad Group",
  description:
    "Create an ad group in an Upgraded Smart+ campaign made with **Create Smart+ Campaign**."
    + " For other campaigns use **Create or Update Ad Group**."
    + " Match `promotion_type` to the campaign objective: `WEBSITE` for website sales, `APP_ANDROID` or `APP_IOS` for app installs (needs `app_id`), `LEAD_GENERATION` for leads."
    + " `CONVERT` needs `pixel_id` and an `optimization_event`. Ask the user for app and pixel IDs from TikTok Ads Manager."
    + " Get location IDs from **List Locations**. Next, call **Create Smart+ Ad**."
    + " [See the documentation](https://business-api.tiktok.com/portal/docs/create-an-upgraded-smart-ad-group/v1.3)",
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
    campaignId: {
      propDefinition: [
        app,
        "campaignId",
      ],
      description: "Smart+ campaign ID returned by **Create Smart+ Campaign**. Example: `1886124853246065`.",
    },
    adgroupName: {
      propDefinition: [
        app,
        "adgroupName",
      ],
      description: "Up to 512 characters, no emoji. Example: `US prospecting`.",
    },
    promotionType: {
      type: "string",
      label: "Promotion Type",
      description: "Where people convert. Example: `WEBSITE`.",
      options: [
        "WEBSITE",
        "APP_ANDROID",
        "APP_IOS",
        "LEAD_GENERATION",
      ],
    },
    promotionTargetType: {
      type: "string",
      label: "Lead Destination",
      description: "Lead generation only: `INSTANT_PAGE` (TikTok Instant Form) or `EXTERNAL_WEBSITE`. Example: `INSTANT_PAGE`.",
      options: [
        "INSTANT_PAGE",
        "EXTERNAL_WEBSITE",
      ],
      optional: true,
    },
    optimizationGoal: {
      propDefinition: [
        app,
        "optimizationGoal",
      ],
      description: "Result to optimize for. `CONVERT` for website conversions, `INSTALL` for app installs, `LEAD_GENERATION` for instant forms. Example: `CLICK`.",
      options: [
        "CLICK",
        "CONVERT",
        "INSTALL",
        "IN_APP_EVENT",
        "TRAFFIC_LANDING_PAGE_VIEW",
        "LEAD_GENERATION",
      ],
    },
    locationIds: {
      propDefinition: [
        app,
        "locationIds",
      ],
    },
    scheduleStartTime: {
      propDefinition: [
        app,
        "scheduleStartTime",
      ],
      label: "Start Time",
      description: "UTC, format `YYYY-MM-DD HH:MM:SS`. Example: `2027-02-01 00:00:00`.",
    },
    scheduleEndTime: {
      propDefinition: [
        app,
        "scheduleEndTime",
      ],
      label: "End Time",
      description: "UTC, same format. Omit to run continuously (only with a dynamic daily budget). Example: `2027-02-28 23:59:59`.",
      optional: true,
    },
    bidType: {
      propDefinition: [
        app,
        "bidType",
      ],
      description: "`BID_TYPE_NO_BID` (default) maximizes delivery. `BID_TYPE_CUSTOM` caps cost and needs `bid_price`. Example: `BID_TYPE_NO_BID`.",
      optional: true,
      default: "BID_TYPE_NO_BID",
    },
    bidPrice: {
      propDefinition: [
        app,
        "bidPrice",
      ],
      label: "Target Cost",
      description: "Target cost per click (for `CLICK`) or per result (other goals). Only with `BID_TYPE_CUSTOM`. Example: `1.50`.",
      optional: true,
    },
    pixelId: {
      type: "string",
      label: "Pixel ID",
      description: "Needed for `CONVERT`. Ask the user to copy it from TikTok Ads Manager. Example: `7012345678901234567`.",
      optional: true,
    },
    optimizationEvent: {
      type: "string",
      label: "Optimization Event",
      description: "Conversion event. Required with `pixel_id` or `IN_APP_EVENT`. Example: `ON_WEB_REGISTER`, `SHOPPING`.",
      optional: true,
    },
    appId: {
      type: "string",
      label: "App ID",
      description: "Required for app installs. Ask the user to copy it from TikTok Ads Manager. Example: `7012345678901234567`.",
      optional: true,
    },
    placements: {
      propDefinition: [
        app,
        "placements",
      ],
      description: "Omit for TikTok only. Example: `[\"PLACEMENT_TIKTOK\"]`.",
      optional: true,
    },
    languages: {
      type: "string[]",
      label: "Languages",
      description: "Language codes. Example: `[\"en\"]`.",
      optional: true,
    },
    ageGroups: {
      propDefinition: [
        app,
        "ageGroups",
      ],
      description: "Omit for automatic targeting, which reaches ages 18 and over. Setting it switches to manual targeting. Example: `[\"AGE_25_34\"]`.",
      optional: true,
    },
    gender: {
      propDefinition: [
        app,
        "gender",
      ],
      description: "Setting a single gender switches to manual targeting. Example: `GENDER_FEMALE`.",
      optional: true,
    },
    interestCategoryIds: {
      propDefinition: [
        app,
        "interestCategoryIds",
      ],
      description: "Returned as `interest_category_id` by **List Interest Categories**. Setting it switches to manual targeting. Example: `[\"15\"]`.",
      optional: true,
    },
    budget: {
      type: "string",
      label: "Ad Group Budget",
      description: "Only for campaigns with campaign budget optimization off. Campaigns from **Create Smart+ Campaign** do not need it. Example: `20.00`.",
      optional: true,
    },
    budgetMode: {
      type: "string",
      label: "Ad Group Budget Mode",
      description: "Required with `budget`. Example: `BUDGET_MODE_DAY`.",
      options: [
        "BUDGET_MODE_DYNAMIC_DAILY_BUDGET",
        "BUDGET_MODE_DAY",
        "BUDGET_MODE_TOTAL",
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
    const isClick = this.optimizationGoal === "CLICK";
    const isCustomBid = this.bidType === "BID_TYPE_CUSTOM";
    if (isCustomBid && !this.bidPrice) {
      throw new ConfigurationError("`bid_price` is required when `bid_type` is `BID_TYPE_CUSTOM`.");
    }
    const bidPrice = isCustomBid
      ? parseFloat(this.bidPrice)
      : undefined;
    // Automatic targeting silently ignores these settings, so switch to manual
    const isManual = !!(this.ageGroups?.length
      || this.interestCategoryIds?.length
      || (this.gender && this.gender !== "GENDER_UNLIMITED"));

    const response = await this.app.createSmartPlusAdGroup({
      $,
      data: {
        advertiser_id: this.advertiserId,
        request_id: generateRequestId(),
        campaign_id: this.campaignId,
        adgroup_name: this.adgroupName,
        promotion_type: this.promotionType,
        promotion_target_type: this.promotionTargetType,
        optimization_goal: this.optimizationGoal,
        billing_event: isClick
          ? "CPC"
          : "OCPM",
        bid_type: this.bidType || "BID_TYPE_NO_BID",
        bid_price: isClick
          ? bidPrice
          : undefined,
        conversion_bid_price: isClick
          ? undefined
          : bidPrice,
        pixel_id: this.pixelId,
        optimization_event: this.optimizationEvent,
        app_id: this.appId,
        budget: this.budget
          ? parseFloat(this.budget)
          : undefined,
        budget_mode: this.budgetMode,
        schedule_type: this.scheduleEndTime
          ? "SCHEDULE_START_END"
          : "SCHEDULE_FROM_NOW",
        schedule_start_time: this.scheduleStartTime,
        schedule_end_time: this.scheduleEndTime,
        // Omitting placement_type is rejected: TikTok treats it as automatic placement
        placement_type: "PLACEMENT_TYPE_NORMAL",
        placements: this.placements?.length
          ? this.placements
          : [
            "PLACEMENT_TIKTOK",
          ],
        targeting_optimization_mode: isManual
          ? "MANUAL"
          : "AUTOMATIC",
        targeting_spec: {
          location_ids: this.locationIds,
          languages: this.languages,
          age_groups: this.ageGroups,
          gender: isManual
            ? this.gender
            : undefined,
          interest_category_ids: this.interestCategoryIds,
        },
        operation_status: this.operationStatus || "DISABLE",
      },
    });
    $.export("$summary", `Created Smart+ ad group ${response.data?.adgroup_id}: ${this.adgroupName}`);
    return response;
  },
};
