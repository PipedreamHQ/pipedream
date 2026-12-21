export const TRANSCRIPT_PLATFORMS = [
  {
    label: "YouTube",
    value: "youtube",
  },
  {
    label: "TikTok",
    value: "tiktok",
  },
  {
    label: "Douyin",
    value: "douyin",
  },
  {
    label: "Bilibili",
    value: "bilibili",
  },
  {
    label: "X (Twitter)",
    value: "twitter",
  },
  {
    label: "Reddit",
    value: "reddit",
  },
  {
    label: "Facebook",
    value: "facebook",
  },
  {
    label: "LinkedIn",
    value: "linkedin",
  },
  {
    label: "Youku",
    value: "youku",
  },
];

export const TRANSCRIPT_ACTIONS = {
  youtube: "transcript",
  tiktok: "transcript",
  douyin: "transcript",
  bilibili: "subtitles",
  twitter: "video_transcript",
  reddit: "post_transcript",
  facebook: "post_transcript",
  linkedin: "transcript",
  youku: "transcript",
};

export const XIAOHONGSHU_SCENARIOS = [
  {
    label: "Search Notes ($5.56/1K)",
    value: "search",
  },
  {
    label: "Batch Export Comments ($5.56/1K)",
    value: "comments_batch",
  },
  {
    label: "Pugongying Creator Square ($16.00/1K)",
    value: "pgy_content_square",
  },
  {
    label: "Search Products ($5.56/1K)",
    value: "product_search",
  },
  {
    label: "Search Users & Brands ($5.56/1K)",
    value: "search_users",
  },
  {
    label: "Product Reviews ($5.56/1K)",
    value: "reviews",
  },
];

export const PINDUODUO_SCENARIOS = [
  {
    label: "Search Products ($5.56/1K)",
    value: "search",
  },
  {
    label: "Shop Products",
    value: "shop_products",
  },
  {
    label: "Buyer Reviews ($16.67/1K)",
    value: "reviews",
  },
  {
    label: "10B Subsidy Eligibility Check ($6.00/1K)",
    value: "subsidy_check",
  },
  {
    label: "Shop Info ($6.00/1K)",
    value: "shop_info",
  },
  {
    label: "Trending Searches ($3.00/1K)",
    value: "trending_searches",
  },
];

export const SEARCH_TOOLS = [
  "web",
  "deep",
  "news",
  "forum",
  "scholar",
  "shopping",
  "places",
  "semantic",
  "read",
  "map",
  "crawl",
  "crosscheck",
  "harvest",
  "media",
  "similar",
  "suggest",
  "lens",
];

export const RETRYABLE_STATUSES = [
  429,
  502,
  503,
  504,
];

export const IN_PROGRESS_STATUSES = [
  "queued",
  "pending",
  "running",
  "in_progress",
  "processing",
];
