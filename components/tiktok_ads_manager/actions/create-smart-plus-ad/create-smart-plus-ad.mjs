import { ConfigurationError } from "@pipedream/platform";
import app from "../../tiktok_ads_manager.app.mjs";
import { toList } from "../../common/utils.mjs";

export default {
  key: "tiktok_ads_manager-create-smart-plus-ad",
  name: "Create Smart+ Ad",
  description:
    "Create an ad in an Upgraded Smart+ ad group made with **Create Smart+ Ad Group**. For other ad groups use **Create or Update Ad**."
    + " Ads run as Spark Ads under a TikTok identity. Ask the user for the identity type and ID from TikTok Ads Manager."
    + " Either promote an existing post (ask the user for the `tiktok_item_id`), or supply new media from **Upload Creative**:"
    + " a video needs `video_id` plus one cover in `image_ids`; a carousel needs `image_ids` and `music_id`."
    + " `ad_texts` is required for new media."
    + " [See the documentation](https://business-api.tiktok.com/portal/docs/create-an-upgraded-smart-ad/v1.3)",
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
      propDefinition: [
        app,
        "adgroupId",
      ],
      description: "Smart+ ad group ID returned by **Create Smart+ Ad Group**. Example: `1886124967991361`.",
    },
    adName: {
      propDefinition: [
        app,
        "adName",
      ],
      description: "Up to 512 characters, no emoji. Example: `Spring video 1`.",
    },
    identityType: {
      propDefinition: [
        app,
        "identityType",
      ],
    },
    identityId: {
      propDefinition: [
        app,
        "identityId",
      ],
    },
    identityAuthorizedBcId: {
      propDefinition: [
        app,
        "identityAuthorizedBcId",
      ],
      optional: true,
    },
    adFormat: {
      propDefinition: [
        app,
        "adFormat",
      ],
      description: "Defaults to `SINGLE_VIDEO`, or `CAROUSEL_ADS` when `image_ids` or `music_id` is given without a video. Set `CAROUSEL_ADS` for a photo post. Example: `SINGLE_VIDEO`.",
      options: [
        "SINGLE_VIDEO",
        "CAROUSEL_ADS",
      ],
      optional: true,
    },
    tiktokItemId: {
      propDefinition: [
        app,
        "tiktokItemId",
      ],
      optional: true,
    },
    videoId: {
      propDefinition: [
        app,
        "videoId",
      ],
      optional: true,
    },
    imageIds: {
      propDefinition: [
        app,
        "imageIds",
      ],
      description: "Video cover (one) or carousel images (up to 35), returned as `image_id` by **Upload Creative**. Example: `[\"ad-site-i18n-sg/202701015d0dabcd1234\"]`.",
      optional: true,
    },
    musicId: {
      type: "string",
      label: "Music ID",
      description: "Required for a carousel of uploaded images. Ask the user for it. Example: `7012345678901234567`.",
      optional: true,
    },
    adTexts: {
      type: "string[]",
      label: "Ad Texts",
      description: "Up to 5 text variations. Example: `[\"Shop the spring sale\"]`.",
      optional: true,
    },
    callToActions: {
      type: "string[]",
      label: "Calls to Action",
      description: "Up to 3, such as `LEARN_MORE`, `SHOP_NOW`, `SIGN_UP` or `DOWNLOAD_NOW`. Some ad types require one. Example: `[\"SHOP_NOW\"]`.",
      optional: true,
    },
    landingPageUrl: {
      propDefinition: [
        app,
        "landingPageUrl",
      ],
      description: "Where the ad sends people (website ads). Example: `https://example.com/offer`.",
      optional: true,
    },
    pageId: {
      type: "string",
      label: "Instant Form ID",
      description: "Instant Form page ID. Ask the user to copy it from TikTok Ads Manager. Example: `7012345678901234567`.",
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
