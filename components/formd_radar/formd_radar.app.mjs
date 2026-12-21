import {
  ConfigurationError, axios,
} from "@pipedream/platform";
import {
  DEFAULT_PAID_LIMIT,
  DEFAULT_PAID_POLL_LIMIT,
  DEFAULT_PREVIEW_LIMIT,
  DEFAULT_PREVIEW_POLL_LIMIT,
  DEFAULT_SAMPLE_LIMIT,
  INDUSTRY_OPTIONS,
  MAX_PAID_LIMIT,
  MAX_PREVIEW_LIMIT,
  MAX_SAMPLE_LIMIT,
  SORT_OPTIONS,
  STATE_OPTIONS,
} from "./common/constants.mjs";
import {
  buildAuthHeaders,
  buildPreviewParams,
  compactParams,
} from "./common/utils.mjs";

export default {
  type: "app",
  app: "formd_radar",
  propDefinitions: {
    industry: {
      type: "string",
      label: "Industry",
      description: "Filter raises by SEC Form D industry group, e.g. `Other Technology` or `Biotechnology`. Choose `All industries` to include every sector.",
      options: INDUSTRY_OPTIONS,
      optional: true,
      default: "all",
    },
    state: {
      type: "string",
      label: "US State",
      description: "Filter raises by issuer state code, e.g. `CA`, `NY` or `TX`. Choose `All states` to include every state plus DC.",
      options: STATE_OPTIONS,
      optional: true,
      default: "all",
    },
    minAmount: {
      type: "integer",
      label: "Minimum Amount Sold (USD)",
      description: "Only include raises whose total amount sold is at least this many US dollars, e.g. `1000000` for $1M+ raises.",
      optional: true,
      min: 0,
    },
    search: {
      type: "string",
      label: "Search",
      description: "Keyword matched against company name, city, industry and executive names, e.g. `AI` or `Robotics`. Leave blank for all raises.",
      optional: true,
    },
    sort: {
      type: "string",
      label: "Sort Order",
      description: "Order of preview results: `largest_7d` sorts by recent raise size and `latest` sorts by filing date.",
      options: SORT_OPTIONS,
      optional: true,
      default: "largest_7d",
    },
    previewLimit: {
      type: "integer",
      label: "Preview Rows",
      description: "Maximum preview rows to return, e.g. `10`. Between 1 and 60; defaults to `25`.",
      optional: true,
      min: 1,
      max: MAX_PREVIEW_LIMIT,
      default: DEFAULT_PREVIEW_LIMIT,
    },
    sampleLimit: {
      type: "integer",
      label: "Sample CSV Rows",
      description: "Number of sample CSV filing rows to download, e.g. `5`. Between 1 and 25; defaults to `10`.",
      optional: true,
      min: 1,
      max: MAX_SAMPLE_LIMIT,
      default: DEFAULT_SAMPLE_LIMIT,
    },
    filingsLimit: {
      type: "integer",
      label: "Maximum Rows",
      description: "Maximum operating-startup Form D rows to return, e.g. `50`. Between 1 and 500; defaults to `100`.",
      optional: true,
      min: 1,
      max: MAX_PAID_LIMIT,
      default: DEFAULT_PAID_LIMIT,
    },
    offset: {
      type: "integer",
      label: "Offset",
      description: "Number of rows to skip for pagination, e.g. `0` for the first page or `100` for the second page.",
      optional: true,
      min: 0,
      default: 0,
    },
    previewPollLimit: {
      type: "integer",
      label: "Preview Rows Per Check",
      description: "Maximum preview rows to check on each poll, e.g. `50`. Between 1 and 60; defaults to `60`.",
      optional: true,
      min: 1,
      max: MAX_PREVIEW_LIMIT,
      default: DEFAULT_PREVIEW_POLL_LIMIT,
    },
    filingsPollLimit: {
      type: "integer",
      label: "Filings Per Check",
      description: "Maximum full-feed rows to check on each poll, e.g. `100`. Between 1 and 500; defaults to `100`.",
      optional: true,
      min: 1,
      max: MAX_PAID_LIMIT,
      default: DEFAULT_PAID_POLL_LIMIT,
    },
  },
  methods: {
    _baseUrl() {
      return "https://formd.listingrail.com";
    },
    _authHeaders() {
      try {
        return buildAuthHeaders(this.$auth?.api_key);
      } catch (error) {
        throw new ConfigurationError(
          `${error.message}. Connect FormD Radar with your API key from https://formd.listingrail.com/portal`,
        );
      }
    },
    _headers() {
      return {
        Accept: "application/json",
        ...this._authHeaders(),
      };
    },
    /**
     * Send an authenticated request to the FormD Radar REST API.
     *
     * @param {Object} opts - Request options
     * @param {Object} [opts.$=this] - Pipedream context
     * @param {string} opts.path - API path such as `/api/v1/filings`
     * @param {Object} [opts.params] - Query parameters
     * @param {Object} [opts.headers] - Extra headers
     * @returns {Promise<Object|string>} API response data
     */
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
     * Get live FormD Radar coverage stats, industries, states and plans.
     *
     * @param {Object} [opts] - Request options
     * @param {Object} [opts.$=this] - Pipedream context
     * @returns {Promise<Object>} Live feed stats
     */
    getStats({
      $ = this, ...args
    } = {}) {
      return axios($, {
        baseURL: this._baseUrl(),
        headers: {
          Accept: "application/json",
        },
        ...args,
        url: "/api/stats",
      });
    },
    /**
     * Search operating-startup Form D raises from the keyless public preview.
     *
     * @param {Object} opts - Query options
     * @param {Object} [opts.$=this] - Pipedream context
     * @param {string} [opts.industry="all"] - Industry group or `all`
     * @param {string} [opts.state="all"] - Two-letter US state code or `all`
     * @param {number} [opts.minAmount] - Minimum amount sold in USD
     * @param {string} [opts.search] - Keyword search
     * @param {string} [opts.sort="largest_7d"] - `largest_7d` or `latest`
     * @param {number} [opts.limit=25] - Maximum rows (1 to 60)
     * @returns {Promise<Object>} Preview response with `count` and `filings`
     */
    getPreview({
      $ = this, ...params
    } = {}) {
      return axios($, {
        baseURL: this._baseUrl(),
        headers: {
          Accept: "application/json",
        },
        url: "/api/preview",
        params: buildPreviewParams(params),
      });
    },
    /**
     * Download the keyless 10-row sample CSV of operating-startup raises.
     *
     * @param {Object} opts - Request options
     * @param {Object} [opts.$=this] - Pipedream context
     * @param {number} [opts.limit=10] - Sample rows (1 to 25)
     * @returns {Promise<string>} Raw CSV text
     */
    async getSampleCsv({
      $ = this, limit = DEFAULT_SAMPLE_LIMIT, ...args
    } = {}) {
      const response = await axios($, {
        baseURL: this._baseUrl(),
        headers: {
          Accept: "text/csv",
        },
        responseType: "text",
        url: "/api/sample.csv",
        params: {
          limit,
        },
        ...args,
      });
      return typeof response === "string"
        ? response
        : String(response?.data || "");
    },
    /**
     * List operating-startup Form D raises through the paid REST API.
     *
     * @param {Object} opts - Query options
     * @param {Object} [opts.$=this] - Pipedream context
     * @param {string} [opts.industry="all"] - Industry group or `all`
     * @param {string} [opts.state="all"] - Two-letter US state code or `all`
     * @param {number} [opts.minAmount] - Minimum amount sold in USD
     * @param {string} [opts.search] - Keyword search
     * @param {number} [opts.limit=100] - Maximum rows (1 to 500)
     * @param {number} [opts.offset=0] - Pagination offset
     * @returns {Promise<Object>} API response with `plan`, `count` and `filings`
     */
    searchFilings({
      $ = this, ...params
    } = {}) {
      return this._makeRequest({
        $,
        path: "/api/v1/filings",
        params: compactParams({
          industry: params.industry || "all",
          state: params.state || "all",
          min_amount: params.minAmount,
          search: String(params.search || "").trim(),
          limit: params.limit,
          offset: params.offset,
        }),
      });
    },
    /**
     * Fetch the current FormD Radar subscription plans from the public stats feed.
     *
     * @param {Object} [opts] - Request options
     * @param {Object} [opts.$=this] - Pipedream context
     * @returns {Promise<Object[]>} Plan objects with monthly and annual prices
     */
    async getPlans({
      $ = this, ...args
    } = {}) {
      const stats = await this.getStats({
        $,
        ...args,
      });
      return stats.plans || [];
    },
  },
};
