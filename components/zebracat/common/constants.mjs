const BASE_URL = "https://api.zebracat.ai/api/v1/public";
const DOCS_URL = "https://api.zebracat.ai/docs/guides/video-lifecycle";
const WEBHOOK_DOCS_URL = "https://api.zebracat.ai/docs/guides/webhooks";
const PAGE_SIZE = 50;

/** Why a video that is not at `plan_ready` cannot be made yet, by phase. */
const NOT_READY_REASONS = {
  planning: "Its plan is still being written. Run this step again once the plan is ready.",
  needs_input: "Its plan has a question for you. Answer it in Zebracat first.",
  generating: "It is already being made.",
  rendering: "It is already being made.",
  completed: "It is already made.",
  failed: "It failed.",
  cancelled: "It was cancelled.",
};

const INPUT_KINDS = [
  {
    label: "Idea (Zebracat writes the script)",
    value: "idea",
  },
  {
    label: "Script (your words become the voiceover)",
    value: "script",
  },
  {
    label: "Link (Zebracat reads the page)",
    value: "url",
  },
];

const ASPECTS = [
  {
    label: "Vertical 9:16 (TikTok, Reels, Shorts)",
    value: "vertical",
  },
  {
    label: "Horizontal 16:9 (YouTube)",
    value: "horizontal",
  },
  {
    label: "Square 1:1",
    value: "square",
  },
];

const QUALITIES = [
  {
    label: "Quick",
    value: "quick",
  },
  {
    label: "Balanced",
    value: "balanced",
  },
  {
    label: "Cinematic",
    value: "cinematic",
  },
];

export default {
  BASE_URL,
  DOCS_URL,
  WEBHOOK_DOCS_URL,
  PAGE_SIZE,
  NOT_READY_REASONS,
  INPUT_KINDS,
  ASPECTS,
  QUALITIES,
};
