import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "tiktok_ads_manager",
  propDefinitions: {
    advertiserId: {
      type: "string",
      label: "Advertiser ID",
      description: "Your TikTok Ads Manager advertiser ID. Find it in the Ads Manager URL after `aadvid=` (e.g., `aadvid=7123456789012345678`). Also visible under Account Info in Business Center.",
    },
    page: {
      type: "integer",
      label: "Page",
      description: "Page number for paginated results. Starts at 1.",
      optional: true,
      default: 1,
    },
    pageSize: {
      type: "integer",
      label: "Page Size",
      description: "Number of results per page (default: 20, max: 1000).",
      optional: true,
      default: 20,
    },
    operationStatus: {
      type: "string",
      label: "Status",
      description: "Operational status. `ENABLE` = active, `DISABLE` = paused. Example: `DISABLE`.",
      optional: true,
      options: [
        "ENABLE",
        "DISABLE",
      ],
    },
    primaryStatus: {
      type: "string",
      label: "Filter by Status",
      description: "Filter results by primary status. Leave blank for all statuses.",
      optional: true,
      options: [
        "STATUS_ALL",
        "STATUS_ACTIVE",
        "STATUS_NOT_ACTIVE",
        "STATUS_DELETED",
        "STATUS_CAMPAIGN_DELETE",
      ],
    },
    budgetMode: {
      type: "string",
      label: "Budget Mode",
      description: "`BUDGET_MODE_DAY` for a daily cap; `BUDGET_MODE_TOTAL` for a lifetime total; `BUDGET_MODE_DYNAMIC_DAILY_BUDGET` for an average daily budget over a week (ad groups only); `BUDGET_MODE_INFINITE` for no budget cap (non-CBO campaigns only). Example: `BUDGET_MODE_DAY`.",
      options: [
        "BUDGET_MODE_DAY",
        "BUDGET_MODE_TOTAL",
        "BUDGET_MODE_DYNAMIC_DAILY_BUDGET",
        "BUDGET_MODE_INFINITE",
      ],
    },
    budget: {
      type: "string",
      label: "Budget",
      description: "Budget amount in the account's currency. Example: `50.00` for $50 USD.",
    },
    campaignId: {
      type: "string",
      label: "Campaign ID",
      description: "Campaign ID, returned by **List Campaigns** or **Create Smart+ Campaign**. Example: `1886124853246065`.",
    },
    campaignName: {
      type: "string",
      label: "Campaign Name",
      description: "Campaign name, up to 512 characters. Example: `Spring Sale`.",
    },
    objectiveType: {
      type: "string",
      label: "Objective Type",
      description: "Advertising objective. Example: `WEB_CONVERSIONS`.",
    },
    adgroupId: {
      type: "string",
      label: "Ad Group ID",
      description: "Ad group ID, returned by **List Ad Groups** or **Create Smart+ Ad Group**. Example: `1886124967991361`.",
    },
    adgroupName: {
      type: "string",
      label: "Ad Group Name",
      description: "Ad group name, up to 512 characters. Example: `US prospecting`.",
    },
    adName: {
      type: "string",
      label: "Ad Name",
      description: "Ad name, up to 512 characters. Example: `Spring video 1`.",
    },
    placements: {
      type: "string[]",
      label: "Placements",
      description: "Where ads appear. Example: `[\"PLACEMENT_TIKTOK\"]`.",
      options: [
        "PLACEMENT_TIKTOK",
        "PLACEMENT_PANGLE",
        "PLACEMENT_GLOBAL_APP_BUNDLE",
      ],
    },
    scheduleStartTime: {
      type: "string",
      label: "Schedule Start Time",
      description: "Ad group start time in UTC. Example: `2027-02-01 00:00:00`.",
    },
    scheduleEndTime: {
      type: "string",
      label: "Schedule End Time",
      description: "Ad group end time in UTC. Example: `2027-02-28 23:59:59`.",
    },
    optimizationGoal: {
      type: "string",
      label: "Optimization Goal",
      description: "Result TikTok optimizes for. Example: `CLICK`.",
    },
    bidType: {
      type: "string",
      label: "Bid Type",
      description: "`BID_TYPE_NO_BID` bids automatically; `BID_TYPE_CUSTOM` caps cost. Example: `BID_TYPE_NO_BID`.",
      options: [
        "BID_TYPE_NO_BID",
        "BID_TYPE_CUSTOM",
      ],
    },
    bidPrice: {
      type: "string",
      label: "Bid Price",
      description: "Target amount in the account currency. Example: `1.50`.",
    },
    locationIds: {
      type: "string[]",
      label: "Location IDs",
      description: "Target location IDs, returned as `location_id` by **List Locations**. Example: `[\"6252001\"]` (United States).",
    },
    ageGroups: {
      type: "string[]",
      label: "Age Groups",
      description: "Target age groups. Example: `[\"AGE_25_34\", \"AGE_35_44\"]`.",
      options: [
        "AGE_13_17",
        "AGE_18_24",
        "AGE_25_34",
        "AGE_35_44",
        "AGE_45_54",
        "AGE_55_100",
      ],
    },
    gender: {
      type: "string",
      label: "Gender",
      description: "Target gender. Example: `GENDER_FEMALE`.",
      options: [
        "GENDER_UNLIMITED",
        "GENDER_MALE",
        "GENDER_FEMALE",
      ],
    },
    interestCategoryIds: {
      type: "string[]",
      label: "Interest Category IDs",
      description: "Interest category IDs. Example: `[\"15\"]`.",
    },
    identityType: {
      type: "string",
      label: "Identity Type",
      description: "TikTok identity type: `AUTH_CODE` (authorized post), `TT_USER` (TikTok business account) or `BC_AUTH_TT` (authorized through Business Center). Example: `TT_USER`.",
      options: [
        "AUTH_CODE",
        "TT_USER",
        "BC_AUTH_TT",
      ],
    },
    identityId: {
      type: "string",
      label: "Identity ID",
      description: "ID of the TikTok identity. **List Ads** may return it as `identity_id` on existing ads; otherwise ask the user. Example: `7012345678901234567`.",
    },
    identityAuthorizedBcId: {
      type: "string",
      label: "Business Center ID",
      description: "Business Center ID. Required when `identity_type` is `BC_AUTH_TT`; ask the user for it. Example: `7012345678901234567`.",
    },
    tiktokItemId: {
      type: "string",
      label: "TikTok Post ID",
      description: "ID of an existing TikTok post: the number after `/video/` in its URL, e.g. `7123456789012345678`. **List Ads** may also return it as `tiktok_item_id`.",
    },
    adFormat: {
      type: "string",
      label: "Ad Format",
      description: "Creative format. Example: `SINGLE_VIDEO`.",
    },
    imageIds: {
      type: "string[]",
      label: "Image IDs",
      description: "Image asset IDs, returned as `image_id` by **Upload Creative**. Example: `[\"ad-site-i18n-sg/202701015d0dabcd1234\"]`.",
    },
    videoId: {
      type: "string",
      label: "Video ID",
      description: "Video asset ID, returned as `video_id` by **Upload Creative**. Example: `v10033g50000abcd1234`.",
    },
    landingPageUrl: {
      type: "string",
      label: "Landing Page URL",
      description: "Where the ad sends people. Example: `https://example.com/offer`.",
    },
  },
  methods: {
    _baseUrl() {
      return "https://business-api.tiktok.com/open_api/v1.3";
    },
    _headers() {
      return {
        "Access-Token": this.$auth.oauth_access_token,
      };
    },
    async _makeRequest({
      $ = this, method = "GET", path, params, data, headers = {},
    }) {
      return axios($, {
        method,
        url: `${this._baseUrl()}${path}`,
        headers: {
          "Content-Type": "application/json",
          ...this._headers(),
          ...headers,
        },
        params,
        data,
      });
    },
    async _makeCheckedRequest(args) {
      // TikTok reports API errors in the body of an HTTP 200 response
      const response = await this._makeRequest(args);
      if (response?.code !== 0) {
        throw new Error(`TikTok error ${response?.code}: ${response?.message}`);
      }
      return response;
    },
    createSmartPlusCampaign({
      $, data,
    }) {
      return this._makeCheckedRequest({
        $,
        method: "POST",
        path: "/smart_plus/campaign/create/",
        data,
      });
    },
    createSmartPlusAdGroup({
      $, data,
    }) {
      return this._makeCheckedRequest({
        $,
        method: "POST",
        path: "/smart_plus/adgroup/create/",
        data,
      });
    },
    createSmartPlusAd({
      $, data,
    }) {
      return this._makeCheckedRequest({
        $,
        method: "POST",
        path: "/smart_plus/ad/create/",
        data,
      });
    },
    listRegions({
      $, params,
    }) {
      return this._makeCheckedRequest({
        $,
        path: "/tool/region/",
        params,
      });
    },
    listInterestCategories({
      $, params,
    }) {
      return this._makeCheckedRequest({
        $,
        path: "/tool/interest_category/",
        params,
      });
    },
    getAdvertiserInfo({
      $, params,
    }) {
      return this._makeRequest({
        $,
        path: "/advertiser/info/",
        params,
      });
    },
    listCampaigns({
      $, params,
    }) {
      return this._makeCheckedRequest({
        $,
        path: "/campaign/get/",
        params,
      });
    },
    createCampaign({
      $, data,
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/campaign/create/",
        data,
      });
    },
    updateCampaign({
      $, data,
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/campaign/update/",
        data,
      });
    },
    listAdGroups({
      $, params,
    }) {
      return this._makeCheckedRequest({
        $,
        path: "/adgroup/get/",
        params,
      });
    },
    createAdGroup({
      $, data,
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/adgroup/create/",
        data,
      });
    },
    updateAdGroup({
      $, data,
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/adgroup/update/",
        data,
      });
    },
    listAds({
      $, params,
    }) {
      return this._makeCheckedRequest({
        $,
        path: "/ad/get/",
        params,
      });
    },
    createAd({
      $, data,
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/ad/create/",
        data,
      });
    },
    updateAd({
      $, data,
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/ad/update/",
        data,
      });
    },
    uploadImage({
      $, data, headers,
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/file/image/ad/upload/",
        data,
        headers,
      });
    },
    uploadVideo({
      $, data, headers,
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/file/video/ad/upload/",
        data,
        headers,
      });
    },
    getReport({
      $, params,
    }) {
      return this._makeCheckedRequest({
        $,
        path: "/report/integrated/get/",
        params,
      });
    },
    listAudiences({
      $, params,
    }) {
      return this._makeCheckedRequest({
        $,
        path: "/dmp/custom_audience/list/",
        params,
      });
    },
    uploadAudienceFile({
      $, data, headers,
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/dmp/custom_audience/file/upload/",
        data,
        headers,
      });
    },
    createCustomAudience({
      $, data,
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/dmp/custom_audience/create/",
        data,
      });
    },
    updateCustomAudience({
      $, data,
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/dmp/custom_audience/update/",
        data,
      });
    },
    createLookalikeAudience({
      $, data,
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/dmp/custom_audience/lookalike/create/",
        data,
      });
    },
    sendConversionEvent({
      $, data,
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/pixel/batch/",
        data,
      });
    },
    getSparkAdVideoInfo({
      $, params,
    }) {
      return this._makeCheckedRequest({
        $,
        path: "/identity/video/info/",
        params,
      });
    },
  },
};
