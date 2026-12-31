import { ConfigurationError } from "@pipedream/platform";
import app from "../../tiktok_ads_manager.app.mjs";

export default {
  key: "tiktok_ads_manager-create-smart-plus-ad-group",
  name: "Create Smart+ Ad Group",
  description:
    "Create an ad group in an Upgraded Smart+ campaign made with **Create Smart+ Campaign**."
    + " For other campaigns use **Create or Update Ad Group**."
    + " Match `promotion_type` to the campaign objective: `WEBSITE` for website sales, `APP_ANDROID` or `APP_IOS` for app installs (needs `app_id`), `LEAD_GENERATION` for leads."
    + " `CONVERT` needs `pixel_id` and an `optimization_event`. Ask the user for app and pixel IDs from TikTok Ads Manager."
    + " Get location IDs from **List Locations**. Next, call **Create Smart+ Ad**."
    + " [See the documentation](https://business-api.tiktok.com/portal/docs/marketing-api/v1.3)",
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
      type: "string",
      label: "Campaign ID",
      description: "Smart+ campaign ID returned by **Create Smart+ Campaign**.",
    },
    adgroupName: {
      type: "string",
      label: "Ad Group Name",
      description: "Up to 512 characters, no emoji.",
    },
    promotionType: {
      type: "string",
      label: "Promotion Type",
      description: "Where people convert.",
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
      description: "Lead generation only: `INSTANT_PAGE` (TikTok Instant Form) or `EXTERNAL_WEBSITE`.",
      options: [
        "INSTANT_PAGE",
        "EXTERNAL_WEBSITE",
      ],
      optional: true,
    },
    optimizationGoal: {
      type: "string",
      label: "Optimization Goal",
      description: "Result to optimize for. `CONVERT` for website conversions, `INSTALL` for app installs, `LEAD_GENERATION` for instant forms.",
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
      type: "string[]",
      label: "Location IDs",
      description: "Target location IDs from **List Locations**. Example: `6252001` (United States).",
    },
    scheduleStartTime: {
      type: "string",
      label: "Start Time",
      description: "UTC, format `YYYY-MM-DD HH:MM:SS`.",
    },
    scheduleEndTime: {
      type: "string",
      label: "End Time",
      description: "UTC, same format. Omit to run continuously (only with a dynamic daily budget).",
      optional: true,
    },
    bidType: {
      type: "string",
      label: "Bid Type",
      description: "`BID_TYPE_NO_BID` (default) maximizes delivery. `BID_TYPE_CUSTOM` caps cost and needs `bid_price`.",
      options: [
        "BID_TYPE_NO_BID",
        "BID_TYPE_CUSTOM",
      ],
      optional: true,
      default: "BID_TYPE_NO_BID",
    },
    bidPrice: {
      type: "string",
      label: "Target Cost",
      description: "Target cost per click (for `CLICK`) or per result (other goals). Only with `BID_TYPE_CUSTOM`.",
      optional: true,
    },
    pixelId: {
      type: "string",
      label: "Pixel ID",
      description: "Pixel ID from TikTok Ads Manager. Needed for `CONVERT`.",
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
      description: "App ID from TikTok Ads Manager. Required for app installs.",
      optional: true,
    },
    placements: {
      type: "string[]",
      label: "Placements",
      description: "Where ads appear. Omit for TikTok only.",
      options: [
        "PLACEMENT_TIKTOK",
        "PLACEMENT_PANGLE",
        "PLACEMENT_GLOBAL_APP_BUNDLE",
      ],
      optional: true,
    },
    languages: {
      type: "string[]",
      label: "Languages",
      description: "Language codes. Example: `en`.",
      optional: true,
    },
    ageGroups: {
      type: "string[]",
      label: "Age Groups",
      description: "Omit for all ages. Setting it switches to manual targeting.",
      options: [
        "AGE_13_17",
        "AGE_18_24",
        "AGE_25_34",
        "AGE_35_44",
        "AGE_45_54",
        "AGE_55_100",
      ],
      optional: true,
    },
    gender: {
      type: "string",
      label: "Gender",
      description: "Setting a single gender switches to manual targeting.",
      options: [
        "GENDER_UNLIMITED",
        "GENDER_MALE",
        "GENDER_FEMALE",
      ],
      optional: true,
    },
    interestCategoryIds: {
      type: "string[]",
      label: "Interest Category IDs",
      description: "Setting it switches to manual targeting.",
      optional: true,
    },
    budget: {
      type: "string",
      label: "Ad Group Budget",
      description: "Only for campaigns with campaign budget optimization off. Campaigns from **Create Smart+ Campaign** do not need it.",
      optional: true,
    },
    budgetMode: {
      type: "string",
      label: "Ad Group Budget Mode",
      description: "Required with `budget`.",
      options: [
        "BUDGET_MODE_DYNAMIC_DAILY_BUDGET",
        "BUDGET_MODE_DAY",
        "BUDGET_MODE_TOTAL",
      ],
      optional: true,
    },
    operationStatus: {
      type: "string",
      label: "Status",
      description: "`DISABLE` (default) creates it paused. `ENABLE` makes it live and it can start spending.",
      options: [
        "ENABLE",
        "DISABLE",
      ],
      optional: true,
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
        request_id: this.app.generateRequestId(),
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
