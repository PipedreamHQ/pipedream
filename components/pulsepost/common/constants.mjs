const DEFAULT_ROOT = "https://nindzia.com";
const DEFAULT_ROOT_V2 = "https://v2.nindzia.com";
const V2_KEY_PREFIX = "pp_";

const POST_TYPE_OPTIONS = [
  {
    label: "Draft",
    value: "draft",
  },
  {
    label: "Schedule",
    value: "schedule",
  },
  {
    label: "Publish Now",
    value: "now",
  },
];

const POST_STATE_OPTIONS = [
  {
    label: "Draft",
    value: "DRAFT",
  },
  {
    label: "Scheduled",
    value: "QUEUE",
  },
  {
    label: "Published",
    value: "PUBLISHED",
  },
  {
    label: "Failed",
    value: "ERROR",
  },
];

const STATE_ALIASES = {
  SCHEDULED: "QUEUE",
  FAILED: "ERROR",
  PARTIAL: "ERROR",
};

export default {
  DEFAULT_ROOT,
  DEFAULT_ROOT_V2,
  V2_KEY_PREFIX,
  POST_TYPE_OPTIONS,
  POST_STATE_OPTIONS,
  STATE_ALIASES,
};
