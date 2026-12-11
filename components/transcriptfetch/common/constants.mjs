export const API_BASE_URL = "https://transcriptfetch.com/api/v2";

// A transcript request that needs AI Fallback Transcription may answer with a
// job (HTTP 202) instead of the transcript. The action polls that job, which
// costs nothing, for up to JOB_WAIT_MS before returning the job as it stands.
export const REQUEST_TIMEOUT_MS = 60_000;
export const JOB_WAIT_MS = 90_000;
export const JOB_POLL_MS = 3_000;
export const JOB_ID_PATTERN = /^[A-Za-z0-9_-]+$/;

export const MODE_OPTIONS = [
  {
    label: "Auto (captions, then AI transcription)",
    value: "auto",
  },
  {
    label: "Captions only",
    value: "captions",
  },
  {
    label: "AI transcription of the audio",
    value: "audio",
  },
];

export const SEARCH_PLATFORM_OPTIONS = [
  "youtube",
  "tiktok",
  "instagram",
];

export const SEARCH_TYPE_OPTIONS = [
  "video",
  "channel",
  "playlist",
];

export const UPLOAD_DATE_OPTIONS = [
  "hour",
  "today",
  "week",
  "month",
  "year",
];

export const DURATION_OPTIONS = [
  {
    label: "Short (under 4 minutes)",
    value: "short",
  },
  {
    label: "Medium (4 to 20 minutes)",
    value: "medium",
  },
  {
    label: "Long (over 20 minutes)",
    value: "long",
  },
];

export const SORT_OPTIONS = [
  "relevance",
  "views",
];
