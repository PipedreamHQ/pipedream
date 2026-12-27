import { axios } from "@pipedream/platform";
import {
  DACH_FEED_TYPES,
  FREIGHT_SEGMENTS,
  PLAN_VERTICALS,
} from "./common/constants.mjs";
import {
  applyClientFilter,
  matchesDachFilter,
  matchesFreightFilter,
  matchesProptechFilter,
  normalizeFilter,
  normalizeState,
} from "./common/utils.mjs";

export default {
  type: "app",
  app: "feedrail",
  propDefinitions: {
    proptechFilter: {
      type: "string",
      label: "Portal, Country or City Filter",
      description: "Optional portal slug, ISO country code or city substring, e.g. `zillow`, `GB` or `Austin`. Leave blank to return rows from every portal.",
      optional: true,
    },
    freightState: {
      type: "string",
      label: "US State",
      description: "Optional two-letter US state code to filter carriers, e.g. `TX` or `FL`. Leave blank for every state.",
      optional: true,
    },
    freightSegment: {
      type: "string",
      label: "Freight Segment",
      description: "Optional carrier segment, e.g. `insurance` for carriers with power units or new authority. The `factoring` segment includes carriers if they have at least one power unit or their operation class contains `FOR HIRE` or `AUTHORIZED` (case insensitive).",
      optional: true,
      options: FREIGHT_SEGMENTS,
    },
    dachFeedType: {
      type: "string",
      label: "DACH Feed Type",
      description: "Optional DACH feed type or portal substring, e.g. `ecommerce_price_monitor`, `auto_dealer_inventory`, `real_estate_dach` or `idealo`.",
      optional: true,
      options: DACH_FEED_TYPES,
    },
    limit: {
      type: "integer",
      label: "Maximum Rows",
      description: "Maximum sample rows to return, e.g. `10`. Between 1 and 50; defaults to `10`.",
      optional: true,
      min: 1,
      max: 50,
      default: 10,
    },
    pollLimit: {
      type: "integer",
      label: "Maximum Rows Per Check",
      description: "Maximum sample rows to check on each poll, e.g. `50`. Between 1 and 50; defaults to `50`.",
      optional: true,
      min: 1,
      max: 50,
      default: 50,
    },
    planVertical: {
      type: "string",
      label: "Vertical",
      description: "Optional vertical to filter plans, e.g. `freight`. Leave blank for all plans.",
      optional: true,
      options: PLAN_VERTICALS,
    },
  },
  methods: {
    _baseUrl() {
      return "https://getfeedrail.com";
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
    getMetrics(args = {}) {
      return this._makeRequest({
        path: "/api/metrics",
        ...args,
      });
    },
    listPlans({
      vertical, ...args
    } = {}) {
      return this._makeRequest({
        path: "/api/plans",
        params: vertical
          ? {
            vertical,
          }
          : {},
        ...args,
      });
    },
    async getProptechSample({
      filter = "", limit = 10, ...args
    } = {}) {
      const query = normalizeFilter(filter);
      const response = await this._makeRequest({
        path: "/api/samples/proptech",
        params: {
          filter: query,
          limit,
        },
        ...args,
      });
      const {
        rows, filterFallback,
      } = applyClientFilter(
        response.rows,
        (row) => matchesProptechFilter(row, query),
      );
      return {
        ...response,
        rows,
        returned: rows.length,
        filter_fallback: filterFallback,
      };
    },
    async getFreightSample({
      state = "", segment = "", limit = 10, ...args
    } = {}) {
      const stateCode = normalizeState(state);
      const response = await this._makeRequest({
        path: "/api/samples/freight",
        params: {
          filter: stateCode,
          segment,
          limit,
        },
        ...args,
      });
      const {
        rows, filterFallback,
      } = applyClientFilter(
        response.rows,
        (row) => matchesFreightFilter(row, stateCode, segment),
      );
      return {
        ...response,
        rows,
        returned: rows.length,
        filter_fallback: filterFallback,
      };
    },
    async getDachSample({
      feedType = "", limit = 10, ...args
    } = {}) {
      const query = normalizeFilter(feedType);
      const response = await this._makeRequest({
        path: "/api/samples/dach",
        params: {
          filter: query,
          limit,
        },
        ...args,
      });
      const {
        rows, filterFallback,
      } = applyClientFilter(
        response.rows,
        (row) => matchesDachFilter(row, query),
      );
      return {
        ...response,
        rows,
        returned: rows.length,
        filter_fallback: filterFallback,
      };
    },
  },
};
