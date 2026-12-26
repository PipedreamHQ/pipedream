export const API_BASE_URL = "https://crossly.net/api";

export const MAX_LIMIT = 100;

export const MAX_429_RETRIES = 3;
// Crossly quotas use 60-second windows, so Retry-After never needs more than this.
export const MAX_RETRY_AFTER_SECONDS = 60;

export const WEBHOOK_TOLERANCE_SECONDS = 300;

export const PLATFORMS = [
  "poshmark",
  "mercari",
  "depop",
  "grailed",
  "vinted",
  "whatnot",
  "vestiaire",
  "offerup",
  "facebook",
  "ebay",
  "etsy",
  "shopify",
  "amazon",
  "walmart",
  "curtsy",
];

export const CONDITIONS = [
  "new_with_tags",
  "new_without_tags",
  "like_new",
  "good_used",
  "fair",
];

export const CARRIERS = [
  "usps",
  "ups",
  "fedex",
  "dhl",
  "canada_post",
  "royal_mail",
  "australia_post",
  "other",
];
