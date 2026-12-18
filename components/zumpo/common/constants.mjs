// Platform and enum constants derived from Zumpo OpenAPI v1 schemas.

export const DEFAULT_BASE_URL = "https://api.zumpo.io/v1";

export const PUBLISHING_PLATFORMS = [
  "instagram",
  "facebook",
  "threads",
  "whatsapp",
  "twitter",
  "linkedin",
  "youtube",
  "tiktok",
  "pinterest",
  "reddit",
  "bluesky",
  "telegram",
  "discord",
  "slack",
  "google_business",
  "snapchat",
  "mastodon",
];

// Analytics dashboard query param `platform` uses `googlebusiness` (without underscore).
export const ANALYTICS_PLATFORMS = [
  "all",
  "instagram",
  "facebook",
  "threads",
  "whatsapp",
  "twitter",
  "linkedin",
  "youtube",
  "tiktok",
  "pinterest",
  "reddit",
  "bluesky",
  "telegram",
  "discord",
  "slack",
  "googlebusiness",
  "snapchat",
  "mastodon",
];

export const ACCOUNT_STATUS_OPTIONS = [
  "active",
  "reconnect_required",
  "disconnected",
];

export const ACCOUNT_SORT_OPTIONS = [
  "id",
  "-id",
];

export const CONVERSION_EVENT_NAMES = [
  "Purchase",
  "Lead",
  "CompleteRegistration",
  "AddToCart",
  "InitiateCheckout",
  "ViewContent",
  "Subscribe",
  "Contact",
  "StartTrial",
];

export const CONVERSION_ACTION_SOURCES = [
  "web",
  "app",
  "offline",
  "crm",
  "phone_call",
  "system_generated",
  "business_messaging",
];

export const CONVERSION_MODES = [
  "sync",
  "async",
];
