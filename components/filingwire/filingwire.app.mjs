import { axios } from "@pipedream/platform";
import {
  BASE_URL,
  DEFAULT_LIMIT,
  DEFAULT_POLL_LIMIT,
  FILING_KIND_OPTIONS,
  MAX_LIMIT,
  STATE_OPTIONS,
} from "./common/constants.mjs";
import { buildFilingsParams } from "./common/utils.mjs";

export default {
  type: "app",
  app: "filingwire",
  propDefinitions: {
    state: {
      type: "string",
      label: "US State",
      description: "Filter filings by two-letter US state code, e.g. `TX`, `FL` or `NY`. Choose `ALL` to include every active state.",
      options: STATE_OPTIONS,
      optional: true,
      default: "ALL",
    },
    naics: {
      type: "string",
      label: "NAICS Code",
      description: "Six-digit NAICS code or prefix to filter by industry, e.g. `722511` for restaurants. Leave blank for all industries.",
      optional: true,
    },
    filingKind: {
      type: "string",
      label: "Filing Kind",
      description: "Filter by filing type, e.g. `sales_tax_permit` for permits. Use `sos_entity` for registered entities, `business_license` for licenses or `all` for every kind.",
      options: FILING_KIND_OPTIONS,
      optional: true,
      default: "all",
    },
    county: {
      type: "string",
      label: "County",
      description: "Case-insensitive county name, e.g. `Harris` for Harris County, Texas. Leave blank for all counties.",
      optional: true,
    },
    since: {
      type: "string",
      label: "Since Date",
      description: "Include filings dated on or after this ISO date, e.g. `2026-12-01`. Leave blank for no date lower bound.",
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Maximum Rows",
      description: "Maximum filing rows to return, e.g. `100`. Between 1 and 500; defaults to `50`.",
      optional: true,
      min: 1,
      max: MAX_LIMIT,
      default: DEFAULT_LIMIT,
    },
    pollLimit: {
      type: "integer",
      label: "Initial Request Size",
      description: "Initial request size, e.g. `100` (1 to 500). The first poll emits up to this many filings, capped at 50. Catch-up requests can fetch 500 rows each.",
      optional: true,
      min: 1,
      max: MAX_LIMIT,
      default: DEFAULT_POLL_LIMIT,
    },
  },
  methods: {
    _baseUrl() {
      return BASE_URL;
    },
    _headers() {
      return {
        Authorization: `Bearer ${this.$auth.api_key}`,
        Accept: "application/json",
      };
    },
    _makeRequest({
      $ = this, path, headers = {}, ...args
    } = {}) {
      return axios($, {
        baseURL: this._baseUrl(),
        headers: {
          ...this._headers(),
          ...headers,
        },
        ...args,
        url: path,
      });
    },
    /**
     * Search public-record US business filings through the Agency REST API.
     *
     * @param {Object} opts - Request options
     * @param {Object} [opts.$=this] - Pipedream context
     * @param {string} [opts.state="ALL"] - Two-letter US state code or ALL
     * @param {string} [opts.naics] - Six-digit NAICS code or prefix
     * @param {string} [opts.filingKind="all"] - Filing kind or all
     * @param {string} [opts.since] - ISO date lower bound (YYYY-MM-DD)
     * @param {number} [opts.limit=50] - Maximum rows (1 to 500)
     * @returns {Promise<Object>} API response with `count` and `filings`
     */
    searchFilings({
      $ = this, ...params
    } = {}) {
      return this._makeRequest({
        $,
        path: "/api/v1/filings",
        params: buildFilingsParams(params),
      });
    },
  },
};
