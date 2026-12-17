export const BASE_URL = "https://bulko.io/api/v1";

export const REPLY_STATUS_OPTIONS = [
  {
    label: "Pending",
    value: "pending",
  },
  {
    label: "Positive",
    value: "positive",
  },
  {
    label: "Negative",
    value: "negative",
  },
  {
    label: "Manual Review",
    value: "manual_review",
  },
  {
    label: "Unmatched",
    value: "unmatched",
  },
  {
    label: "Bounce",
    value: "bounce",
  },
];

export const VERIFY_STATUS_OPTIONS = [
  {
    label: "Valid",
    value: "valid",
  },
  {
    label: "Invalid",
    value: "invalid",
  },
  {
    label: "Accept All",
    value: "accept_all",
  },
  {
    label: "Unknown",
    value: "unknown",
  },
];

export const LANGUAGE_OPTIONS = [
  {
    label: "English",
    value: "en",
  },
  {
    label: "Russian",
    value: "ru",
  },
];

export const REPLIES_PAGE_SIZE = 100;
export const RESULTS_PAGE_SIZE = 1000;
export const MAX_VERIFY_JOB_EMAILS = 100000;
export const MAX_IMPORT_EMAILS = 10000;
