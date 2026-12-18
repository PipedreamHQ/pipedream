export const DEFAULT_MAX_RESULTS = 50;
export const MAX_PAGE_SIZE = 100;
export const MAX_CONVERSATIONS_PAGE_SIZE = 50;
export const MAX_CONVERSATION_PAGES = 2;
export const MAX_CONVERSATION_RESULTS = 100;
export const MAX_CAMPAIGN_LEAD_RESULTS = 10000;
export const IGNORABLE_WEBHOOK_DELETE_STATUSES = Object.freeze([
  401,
  402,
  403,
  404,
]);
export const SIGNATURE_TOLERANCE_SECONDS = 300;

export const LEAD_STATUSES = Object.freeze([
  "new",
  "active",
  "contacted",
  "qualified",
  "lost",
  "unsubscribed",
]);

export const LEAD_TAGS = Object.freeze([
  "positive_reply",
  "not_a_fit",
  "booked_in",
  "no_engagement",
  "off_platform_activity",
  "follow_up_later",
  "do_not_contact",
  "customer",
]);

export const CAMPAIGN_LEAD_STATUSES = Object.freeze([
  "accepted",
  "replied",
  "booked",
  "pending_invite",
  "in_progress",
  "failed",
  "completed",
]);
