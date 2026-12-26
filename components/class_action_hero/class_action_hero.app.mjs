import { axios } from "@pipedream/platform";
import constants from "./common/constants.mjs";

export default {
  type: "app",
  app: "class_action_hero",
  propDefinitions: {
    apiKey: {
      type: "string",
      label: "API Key",
      description: "Optional free Class Action Hero API key, sent as the `X-API-Key` header. Anonymous calls work without a key (25 requests/day per IP); a free key raises the limit to 1,000 requests/day. Get one at https://classactionhero.app/api/#free-key",
      optional: true,
      secret: true,
    },
    state: {
      type: "string",
      label: "State",
      description: "Two-letter US state code (e.g. `CA`). Matches settlements restricted to that state plus nationwide settlements.",
      optional: true,
    },
    proof: {
      type: "string",
      label: "Proof Requirement",
      description: "Filter by the proof a claimant must provide.",
      optional: true,
      options: constants.PROOF_OPTIONS,
    },
    deadlineBefore: {
      type: "string",
      label: "Deadline Before",
      description: "Only settlements with a claim deadline on or before this date (`YYYY-MM-DD`). Undated settlements never match a deadline filter.",
      optional: true,
    },
    deadlineAfter: {
      type: "string",
      label: "Deadline After",
      description: "Only settlements with a claim deadline on or after this date (`YYYY-MM-DD`). Undated settlements never match a deadline filter.",
      optional: true,
    },
    query: {
      type: "string",
      label: "Search Query",
      description: "Case-insensitive substring match on the settlement name.",
      optional: true,
    },
    sort: {
      type: "string",
      label: "Sort",
      description: "Result ordering. `deadline` is soonest first with undated settlements last; `fund` is largest total fund first.",
      optional: true,
      options: constants.SORT_OPTIONS,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Max number of settlements to return.",
      optional: true,
      default: 50,
      min: 1,
    },
    settlementName: {
      type: "string",
      label: "Settlement Name",
      description: "Settlement name, or part of it, to look up (e.g. `Prime Healthcare`).",
    },
    claimUrl: {
      type: "string",
      label: "Claim Site URL",
      description: "Official claim-site URL to look up (e.g. `https://phsettlement.com`).",
      optional: true,
    },
  },
  methods: {
    /**
     * Base URL for the Class Action Hero API.
     * @returns {string} The API base URL.
     */
    _baseUrl() {
      return constants.BASE_URL;
    },
    /**
     * Headers for an API request. Adds the `X-API-Key` header when a key
     * is supplied.
     * @param {string} [apiKey] - Optional free API key.
     * @returns {Object} Request headers.
     */
    _headers(apiKey) {
      const headers = {
        "User-Agent": "@pipedream/class_action_hero",
        "Accept": "application/json",
      };
      if (apiKey) {
        headers["X-API-Key"] = apiKey;
      }
      return headers;
    },
    /**
     * Make a GET request against the Class Action Hero API.
     * @param {Object} opts - Request options.
     * @param {Object} [opts.$] - The Pipedream `$` object.
     * @param {string} opts.path - Path to request, e.g. `/v1/settlements`.
     * @param {Object} [opts.params] - Query string parameters.
     * @param {string} [opts.apiKey] - Optional free API key.
     * @returns {Promise<Object>} The parsed JSON response.
     */
    async _request({
      $ = this, path, params, apiKey,
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        method: "GET",
        headers: this._headers(apiKey),
        params,
      });
    },
    /**
     * List open settlements, with optional filters. Backed by
     * `GET /v1/settlements`.
     * @param {Object} opts - Request options, including `params` filters
     * (`state`, `proof`, `deadline_before`, `deadline_after`, `q`, `sort`,
     * `limit`, `offset`) and an optional `apiKey`.
     * @returns {Promise<Object>} The settlements response, including
     * `settlements`, `count`, and pagination metadata.
     */
    listSettlements(opts = {}) {
      const {
        params, ...rest
      } = opts;
      return this._request({
        path: "/v1/settlements",
        params,
        ...rest,
      });
    },
    /**
     * Fetch the full bulk settlements file. Backed by
     * `GET /api/settlements.json`.
     * @param {Object} opts - Request options.
     * @returns {Promise<Object>} The full dataset, including `meta` and
     * `settlements`.
     */
    getAllSettlements(opts = {}) {
      return this._request({
        path: "/api/settlements.json",
        ...opts,
      });
    },
    /**
     * Verify a settlement by name or official claim-site URL. Backed by
     * `GET /v1/verify`.
     * @param {Object} opts - Request options, including `params` with a
     * `name` or `url`, and an optional `apiKey`.
     * @returns {Promise<Object>} The verification result, including
     * `found`, `status`, `deadline`, and `official_claim_url` when matched.
     */
    verifySettlement(opts = {}) {
      const {
        params, ...rest
      } = opts;
      return this._request({
        path: "/v1/verify",
        params,
        ...rest,
      });
    },
    /**
     * Check API health. Backed by `GET /api/health`.
     * @param {Object} opts - Request options.
     * @returns {Promise<Object>} The health response (`ok`, `service`,
     * `time`).
     */
    getHealth(opts = {}) {
      return this._request({
        path: "/api/health",
        ...opts,
      });
    },
  },
};
