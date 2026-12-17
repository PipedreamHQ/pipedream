const BASE_URL = "https://api.taplio.com/v1";

const DEFAULT_LIMIT = 10;

const MAX_POLLING_RESULTS = 50;

const JOB_LEVELS = [
  "Ownership / Firm Leadership",
  "Executive Leadership",
  "Department Leadership",
  "People Management / Leadership",
  "Upper Mid-Level / Experienced IC",
  "Mid-Level (Individual Contributor)",
  "Entry-Level",
];

const DEPARTMENTS = [
  "Sales",
  "Marketing",
  "Engineering",
  "Operations",
  "Finance / Legal / Admin",
  "Human Resources",
  "Customer service",
  "Other",
];

const INDUSTRIES = [
  "Professional Services",
  "Manufacturing",
  "Financial Services",
  "Technology, Information and Media",
  "Government Administration",
  "Hospitals and Health Care",
  "Education",
  "Retail",
  "Accommodation Services",
  "Transportation, Logistics, Supply Chain and Storage",
  "Construction",
  "Administrative and Support Services",
  "Consumer Services",
  "Entertainment Providers",
  "Oil, Gas, and Mining",
  "Real Estate and Equipment Rental Services",
  "Wholesale",
  "Utilities",
  "Farming, Ranching, Forestry",
  "Holding Companies",
];

const ENGAGEMENT_SOURCES = [
  {
    label: "My own recent posts",
    value: "my_posts",
  },
  {
    label: "A curated influencer feed",
    value: "curated_feed",
  },
  {
    label: "My For You selection",
    value: "for_you",
  },
];

export default {
  BASE_URL,
  DEFAULT_LIMIT,
  MAX_POLLING_RESULTS,
  JOB_LEVELS,
  DEPARTMENTS,
  INDUSTRIES,
  ENGAGEMENT_SOURCES,
};
