import { ConfigurationError } from "@pipedream/platform";
import app from "../../tiktok_ads_manager.app.mjs";

export default {
  key: "tiktok_ads_manager-create-smart-plus-ad",
  name: "Create Smart+ Ad",
  description:
    "Create an ad in an Upgraded Smart+ ad group made with **Create Smart+ Ad Group**. For other ad groups use **Create or Update Ad**."
    + " Ads run as Spark Ads under a TikTok identity. Ask the user for the identity type and ID from TikTok Ads Manager."
    + " Either promote an existing post (ask the user for the `tiktok_item_id`), or supply new media from **Upload Creative**:"
    + " a video needs `video_id` plus one cover in `image_ids`; a carousel needs `image_ids` and `music_id`."
    + " `ad_texts` is required for new media."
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
    adgroupId: {
      type: "string",
      label: "Ad Group ID",
      description: "Smart+ ad group ID returned by **Create Smart+ Ad Group**.",
    },
    adName: {
      type: "string",
      label: "Ad Name",
      description: "Up to 512 characters, no emoji.",
    },
    identityType: {
      type: "string",
      label: "Identity Type",
      description: "TikTok identity, from TikTok Ads Manager.",
      options: [
        "AUTH_CODE",
        "TT_USER",
        "BC_AUTH_TT",
      ],
    },
    identityId: {
      type: "string",
      label: "Identity ID",
      description: "TikTok identity, from TikTok Ads Manager.",
    },
    identityAuthorizedBcId: {
      type: "string",
      label: "Business Center ID",
      description: "Required when `identity_type` is `BC_AUTH_TT`.",
      optional: true,
    },
    adFormat: {
      type: "string",
      label: "Ad Format",
      description: "Defaults to `SINGLE_VIDEO`, or `CAROUSEL_ADS` when `image_ids` or `music_id` is given without a video. Set `CAROUSEL_ADS` for a photo post.",
      options: [
        "SINGLE_VIDEO",
        "CAROUSEL_ADS",
      ],
      optional: true,
    },
    tiktokItemId: {
      type: "string",
      label: "TikTok Post ID",
      description: "Existing post to promote.",
      optional: true,
    },
    videoId: {
      type: "string",
      label: "Video ID",
      description: "Uploaded video ID.",
      optional: true,
    },
    imageIds: {
      type: "string[]",
      label: "Image IDs",
      description: "Video cover (one) or carousel images (up to 35).",
      optional: true,
    },
    musicId: {
      type: "string",
      label: "Music ID",
      description: "Required for a carousel of uploaded images.",
      optional: true,
    },
    adTexts: {
      type: "string[]",
      label: "Ad Texts",
      description: "Up to 5 text variations.",
      optional: true,
    },
    callToActions: {
      type: "string[]",
      label: "Calls to Action",
      description: "Up to 3. Example: `LEARN_MORE`, `SHOP_NOW`, `SIGN_UP`, `DOWNLOAD_NOW`. Some ad types require one.",
      optional: true,
    },
    landingPageUrl: {
      type: "string",
      label: "Landing Page URL",
      description: "Where the ad sends people (website ads).",
      optional: true,
    },
    pageId: {
      type: "string",
      label: "Instant Form ID",
      description: "Instant Form page ID from TikTok Ads Manager.",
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
    const adFormat = this.adFormat
      || (!this.tiktokItemId && !this.videoId && (this.imageIds?.length || this.musicId)
        ? "CAROUSEL_ADS"
        : "SINGLE_VIDEO");
    if (this.identityType === "BC_AUTH_TT" && !this.identityAuthorizedBcId) {
      throw new ConfigurationError("`identity_authorized_bc_id` is required for `BC_AUTH_TT`.");
    }
    if (!this.tiktokItemId) {
      if (!this.adTexts?.length) {
        throw new ConfigurationError("`ad_texts` is required when `tiktok_item_id` is not set.");
      }
      if (adFormat === "SINGLE_VIDEO" && (!this.videoId || !this.imageIds?.length)) {
        throw new ConfigurationError("A video ad needs `video_id` and a cover in `image_ids`, or a `tiktok_item_id`.");
      }
      if (adFormat === "CAROUSEL_ADS" && (!this.imageIds?.length || !this.musicId)) {
        throw new ConfigurationError("A carousel ad needs `image_ids` and `music_id`, or a `tiktok_item_id`.");
      }
    }
    const toList = (values, key) => values?.length
      ? values.map((value) => ({
        [key]: value,
      }))
      : undefined;

    const creativeInfo = {
      ad_format: adFormat,
      identity_type: this.identityType,
      identity_id: this.identityId,
      identity_authorized_bc_id: this.identityAuthorizedBcId,
    };
    if (this.tiktokItemId) {
      creativeInfo.tiktok_item_id = this.tiktokItemId;
    } else {
      creativeInfo.image_info = toList(this.imageIds, "web_uri");
      if (adFormat === "SINGLE_VIDEO") {
        creativeInfo.video_info = {
          video_id: this.videoId,
        };
      } else {
        creativeInfo.music_info = {
          music_id: this.musicId,
        };
      }
    }

    const response = await this.app.createSmartPlusAd({
      $,
      data: {
        advertiser_id: this.advertiserId,
        adgroup_id: this.adgroupId,
        ad_name: this.adName,
        creative_list: [
          {
            creative_info: creativeInfo,
          },
        ],
        ad_text_list: toList(this.adTexts, "ad_text"),
        call_to_action_list: toList(this.callToActions, "call_to_action"),
        landing_page_url_list: this.landingPageUrl
          ? [
            {
              landing_page_url: this.landingPageUrl,
            },
          ]
          : undefined,
        page_list: this.pageId
          ? [
            {
              page_id: this.pageId,
            },
          ]
          : undefined,
        operation_status: this.operationStatus || "DISABLE",
      },
    });
    $.export("$summary", `Created Smart+ ad ${response.data?.smart_plus_ad_id}: ${this.adName}`);
    return response;
  },
};
