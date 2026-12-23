import {
  ConfigurationError,
  axios,
} from "@pipedream/platform";
import {
  BASE_URL,
  CATEGORY_OPTIONS,
  ELIGIBILITY_OPTIONS,
} from "./common/constants.mjs";
import {
  buildAuthHeaders,
  buildExportParams,
} from "./common/utils.mjs";

export default {
  type: "app",
  app: "grantpulse",
  propDefinitions: {
    q: {
      type: "string",
      label: "Search Term",
      description: "Keyword matched against grant title, opportunity number, agency name and synopsis, e.g. `health` or `SBIR`.",
      optional: true,
    },
    category: {
      type: "string",
      label: "Category",
      description: "Filter grants by category slug, e.g. `health-grants` or `science-technology-grants`.",
      options: CATEGORY_OPTIONS,
      optional: true,
      default: "all",
    },
    eligibility: {
      type: "string",
      label: "Eligibility",
      description: "Filter grants by eligible applicant type, e.g. `nonprofit-501c3` or `small-business-sbir`.",
      options: ELIGIBILITY_OPTIONS,
      optional: true,
      default: "all",
    },
    agency: {
      type: "string",
      label: "Agency Slug",
      description: "Filter grants by agency slug, e.g. `national-institutes-of-health`. Leave blank for all agencies; run **List Agencies** to see active slugs.",
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return BASE_URL;
    },
    _authHeaders() {
      try {
        return buildAuthHeaders(this.$auth?.api_key);
      } catch (error) {
        throw new ConfigurationError(
          `${error.message}. Connect GrantPulse with an API key from https://grants.listingrail.com/portal`,
        );
      }
    },
    _makeRequest({
      $ = this, path, headers = {}, ...args
    } = {}) {
      return axios($, {
        baseURL: this._baseUrl(),
        headers: {
          Accept: "application/json",
          ...this._authHeaders(),
          ...headers,
        },
        ...args,
        url: path,
      });
    },
    /**
     * Export matching federal grants through the subscriber export endpoint.
     *
     * @param {Object} opts - Export options
     * @param {Object} [opts.$=this] - Pipedream context
     * @param {string} [opts.q] - Keyword search
     * @param {string} [opts.category] - Category slug or all
     * @param {string} [opts.eligibility] - Eligibility slug or all
     * @param {string} [opts.agency] - Agency slug
     * @param {number} [opts.limit=100] - Maximum rows to return (1 to 5000)
     * @returns {Promise<Object>} Export response with `tier`, counts and `items`
     */
    async exportGrants({
      $ = this, limit, ...params
    } = {}) {
      const response = await this._makeRequest({
        $,
        path: "/api/grants/export.json",
        params: buildExportParams(params),
      });
      if (response?.tier !== "subscriber") {
        throw new ConfigurationError(
          "GrantPulse API key is inactive or not a subscriber key. Connect GrantPulse with an active Solo or Team API key from https://grants.listingrail.com/portal",
        );
      }
      const items = Array.isArray(response.items)
        ? response.items
        : [];
      const requested = Number(limit) || items.length;
      return {
        ...response,
        items: items.slice(0, requested),
      };
    },
  },
};
