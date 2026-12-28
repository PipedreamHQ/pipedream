export const BASE_URL = "https://grants.listingrail.com";

export const MAX_SEARCH_LIMIT = 200;
export const DEFAULT_SEARCH_LIMIT = 50;
export const MAX_ACTION_RESULTS = 1000;

export const MAX_SAMPLE_LIMIT = 25;
export const DEFAULT_SAMPLE_LIMIT = 10;

export const MAX_EXPORT_LIMIT = 5000;
export const DEFAULT_EXPORT_LIMIT = 100;

export const MAX_FIRST_RUN_EVENTS = 50;
export const MAX_POLL_ROWS = 1000;
export const MAX_POLL_PAGES = Math.ceil(MAX_POLL_ROWS / MAX_SEARCH_LIMIT);
export const MAX_SEEN_IDS = 2000;

export const DEFAULT_CLOSING_DAYS = 30;
export const MAX_CLOSING_DAYS = 365;

export const SORT_OPTIONS = [
  {
    label: "Closing date (soonest first)",
    value: "close_date",
  },
  {
    label: "Award ceiling (largest first)",
    value: "ceiling_desc",
  },
  {
    label: "Newest open date",
    value: "newest",
  },
];

export const CATEGORY_OPTIONS = [
  {
    label: "All categories",
    value: "all",
  },
  {
    label: "Health & Medical Research",
    value: "health-grants",
  },
  {
    label: "Education & Workforce",
    value: "education-grants",
  },
  {
    label: "Science, Technology & R&D",
    value: "science-technology-grants",
  },
  {
    label: "Cross-Agency Federal Grants",
    value: "other-federal-grants",
  },
  {
    label: "Agriculture, Food & Nutrition",
    value: "agriculture-food-grants",
  },
  {
    label: "Energy, Infrastructure & Transit",
    value: "energy-infrastructure-grants",
  },
  {
    label: "Environment & Conservation",
    value: "environment-grants",
  },
  {
    label: "Community Development & Housing",
    value: "community-housing-grants",
  },
];

export const ELIGIBILITY_OPTIONS = [
  {
    label: "All eligible organizations",
    value: "all",
  },
  {
    label: "501(c)(3) Nonprofit",
    value: "nonprofit-501c3",
  },
  {
    label: "Small Business / SBIR",
    value: "small-business-sbir",
  },
  {
    label: "State & Local Government",
    value: "state-local-gov",
  },
  {
    label: "Higher Education",
    value: "higher-ed",
  },
  {
    label: "Healthcare",
    value: "healthcare",
  },
  {
    label: "Tribal Government or Organization",
    value: "tribal",
  },
];
