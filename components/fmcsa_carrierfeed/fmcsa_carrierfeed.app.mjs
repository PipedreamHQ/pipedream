import {
  ConfigurationError, axios,
} from "@pipedream/platform";
import {
  AUTHORITY_CLASSES,
  FLEET_TIERS,
  MAX_PREVIEW_LIMIT,
  MAX_SAMPLE_LIMIT,
  STATE_OPTIONS,
} from "./common/constants.mjs";
import {
  cleanDotNumber,
  normalizeCargo,
  normalizeLower,
  normalizeState,
  parseCarrierCsv,
} from "./common/utils.mjs";

export default {
  type: "app",
  app: "fmcsa_carrierfeed",
  propDefinitions: {
    state: {
      type: "string",
      label: "US State",
      description: "Filter carriers by physical state, e.g. `TX` or `CA`. Use `all` to include every state plus DC.",
      options: STATE_OPTIONS,
      optional: true,
      default: "all",
    },
    fleetTier: {
      type: "string",
      label: "Fleet Tier",
      description: "Filter carriers by fleet size tier, e.g. `small_fleet` (2-10 power units) or `owner_operator` (1 power unit).",
      options: FLEET_TIERS,
      optional: true,
      default: "all",
    },
    cargo: {
      type: "string",
      label: "Cargo Type",
      description: "Filter carriers whose FMCSA cargo flag contains this text, e.g. `Hazmat`, `General Freight`, `Refrigerated Food` or `Garbage / Refuse`. Leave blank for every cargo type.",
      optional: true,
    },
    authorityClass: {
      type: "string",
      label: "Authority Class",
      description: "Filter carriers by operating authority, e.g. `for_hire` for Authorized for Hire carriers or `private` for private property carriers.",
      options: AUTHORITY_CLASSES,
      optional: true,
      default: "all",
    },
    days: {
      type: "integer",
      label: "New Authority Within Days",
      description: "Only include carriers whose authority add date is within the last N days, e.g. `7`. Between 1 and 365.",
      optional: true,
      min: 1,
      max: 365,
    },
    search: {
      type: "string",
      label: "Search",
      description: "Search text matched against USDOT number, legal name, DBA name, physical city and officer name, e.g. `FRESCO`.",
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Maximum Rows",
      description: "Maximum carrier preview rows to return, e.g. `10`. Between 1 and 60; defaults to `10`.",
      optional: true,
      min: 1,
      max: MAX_PREVIEW_LIMIT,
      default: 10,
    },
    pollLimit: {
      type: "integer",
      label: "Maximum Rows Per Check",
      description: "Maximum carrier preview rows to check on each poll, e.g. `50`. Between 1 and 60; defaults to `60`.",
      optional: true,
      min: 1,
      max: MAX_PREVIEW_LIMIT,
      default: MAX_PREVIEW_LIMIT,
    },
    sampleLimit: {
      type: "integer",
      label: "Sample Rows",
      description: "Number of sample CSV carrier rows to download, e.g. `5`. Between 1 and 25; defaults to `5`.",
      optional: true,
      min: 1,
      max: MAX_SAMPLE_LIMIT,
      default: 5,
    },
    dotNumber: {
      type: "string",
      label: "USDOT Number",
      description: "USDOT number of the motor carrier to look up, e.g. `5320600`. Use the `dot_number` field from a carrier returned by **Search New Authorities**.",
    },
  },
  methods: {
    _baseUrl() {
      return "https://fmcsa.listingrail.com";
    },
    _makeRequest({
      $ = this, path, ...args
    } = {}) {
      return axios($, {
        baseURL: this._baseUrl(),
        headers: {
          Accept: "application/json",
        },
        ...args,
        url: path,
      });
    },
    /**
     * Search newly authorized motor carriers from the public preview endpoint.
     *
     * @param {Object} opts - Query options
     * @param {string} [opts.state="all"] - Two-letter US state code or `all`
     * @param {string} [opts.fleetTier="all"] - Fleet tier slug or `all`
     * @param {string} [opts.cargo="all"] - FMCSA cargo text filter or `all`
     * @param {string} [opts.authorityClass="all"] - `for_hire`, `private` or `all`
     * @param {number} [opts.days] - Authority add date within the last N days
     * @param {string} [opts.search] - Keyword matched against carrier fields
     * @param {number} [opts.limit=10] - Rows to return, 1 to 60
     * @returns {Promise<Object>} Response with `count` and `carriers`
     */
    async searchNewAuthorities({
      state = "all",
      fleetTier = "all",
      cargo = "all",
      authorityClass = "all",
      days,
      search = "",
      limit = 10,
      ...args
    } = {}) {
      const params = {
        state: normalizeState(state),
        fleet_tier: normalizeLower(fleetTier),
        cargo: normalizeCargo(cargo),
        authority_class: normalizeLower(authorityClass),
        search: String(search || "").trim(),
        limit,
      };
      if (days) {
        params.days = days;
      }
      return this._makeRequest({
        path: "/api/preview",
        params,
        ...args,
      });
    },
    /**
     * Look up one motor carrier by USDOT number.
     *
     * @param {Object} opts - Lookup options
     * @param {string} opts.dotNumber - USDOT number, digits only or formatted
     * @returns {Promise<Object>} Carrier preview record with masked contacts
     */
    async getCarrier({
      dotNumber,
      ...args
    } = {}) {
      const digits = cleanDotNumber(dotNumber);
      if (!digits) {
        throw new ConfigurationError("Enter a valid USDOT number that contains at least one digit, e.g. `5320600`.");
      }
      try {
        const response = await this._makeRequest({
          path: `/api/usdot/${digits}`,
          ...args,
        });
        return response.carrier || response;
      } catch (error) {
        if (error?.response?.status === 404 || error?.statusCode === 404) {
          throw new Error(`No carrier found for USDOT number ${digits}. Check the number at https://fmcsa.listingrail.com/usdot-lookup.`);
        }
        throw error;
      }
    },
    /**
     * Retrieve live coverage statistics and current subscription plans.
     *
     * @returns {Promise<Object>} Feed stats including carrier counts, state counts and plans
     */
    getStats(args = {}) {
      return this._makeRequest({
        path: "/api/stats",
        ...args,
      });
    },
    /**
     * Retrieve the current FMCSA CarrierFeed subscription plans.
     *
     * @returns {Promise<Array>} Plan records with prices and features
     */
    async getPlans(args = {}) {
      const stats = await this.getStats(args);
      return stats.plans || [];
    },
    /**
     * Download and parse the public sample CSV carrier rows.
     *
     * @param {Object} opts - Sample options
     * @param {string} [opts.state="all"] - Two-letter US state code or `all`
     * @param {number} [opts.limit=5] - Sample rows to request, 1 to 25
     * @returns {Promise<Array>} Parsed carrier rows for the requested state
     */
    async getSampleCsv({
      state = "all",
      limit = 5,
      ...args
    } = {}) {
      const requestedState = normalizeState(state);
      const response = await this._makeRequest({
        path: "/api/sample.csv",
        params: {
          state: requestedState,
          limit,
        },
        headers: {
          Accept: "text/csv",
        },
        responseType: "text",
        ...args,
      });
      return parseCarrierCsv(response, requestedState);
    },
  },
};
