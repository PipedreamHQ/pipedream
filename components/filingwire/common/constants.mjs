export const BASE_URL = "https://filings.listingrail.com";

export const MAX_LIMIT = 500;
export const MAX_SAMPLE_ROWS = 25;
export const MAX_FIRST_RUN_EVENTS = 50;
export const MAX_POLL_REQUESTS = 20;
export const MAX_STATE_REQUESTS = 5;
export const MAX_KIND_REQUESTS = 2;
export const MAX_RECENT_IDS = MAX_LIMIT * MAX_POLL_REQUESTS;

export const DEFAULT_LIMIT = 50;
export const DEFAULT_POLL_LIMIT = 100;

export const FILING_KIND_OPTIONS = [
  {
    label: "All filing kinds",
    value: "all",
  },
  {
    label: "Sales tax permit",
    value: "sales_tax_permit",
  },
  {
    label: "Secretary of State entity",
    value: "sos_entity",
  },
  {
    label: "Business license",
    value: "business_license",
  },
];

export const STATE_OPTIONS = [
  {
    label: "All active states",
    value: "ALL",
  },
  {
    label: "California (CA)",
    value: "CA",
  },
  {
    label: "Colorado (CO)",
    value: "CO",
  },
  {
    label: "Connecticut (CT)",
    value: "CT",
  },
  {
    label: "Delaware (DE)",
    value: "DE",
  },
  {
    label: "Florida (FL)",
    value: "FL",
  },
  {
    label: "Iowa (IA)",
    value: "IA",
  },
  {
    label: "Illinois (IL)",
    value: "IL",
  },
  {
    label: "Louisiana (LA)",
    value: "LA",
  },
  {
    label: "Massachusetts (MA)",
    value: "MA",
  },
  {
    label: "Missouri (MO)",
    value: "MO",
  },
  {
    label: "New Jersey (NJ)",
    value: "NJ",
  },
  {
    label: "New York (NY)",
    value: "NY",
  },
  {
    label: "Ohio (OH)",
    value: "OH",
  },
  {
    label: "Oregon (OR)",
    value: "OR",
  },
  {
    label: "Pennsylvania (PA)",
    value: "PA",
  },
  {
    label: "Texas (TX)",
    value: "TX",
  },
  {
    label: "Virginia (VA)",
    value: "VA",
  },
  {
    label: "Washington (WA)",
    value: "WA",
  },
];
