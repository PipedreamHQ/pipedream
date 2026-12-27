import { axios } from "@pipedream/platform";
import {
  BASE_URL,
  DEFAULT_PROFIT_MARGIN_PCT,
  DEFAULT_STATE,
  DEFAULT_TRADE,
} from "./common/constants.mjs";

export default {
  type: "app",
  app: "tarifaoficio",
  propDefinitions: {
    trade: {
      type: "string",
      label: "Trade",
      description: "Home-service trade slug, e.g. `limpieza-residencial` or `handyman`. Use **List Trades** to find supported trade slugs (the `slug` field).",
      optional: true,
      default: DEFAULT_TRADE,
      async options() {
        const { trades = [] } = await this.listTrades();
        return trades.map((trade) => ({
          label: `${trade.name_en} (${trade.slug})`,
          value: trade.slug,
        }));
      },
    },
    state: {
      type: "string",
      label: "State",
      description: "US state two-letter code, slug or name, e.g. `TX`, `texas` or `California`. Use **List States** to find state codes (the `abbr` field).",
      optional: true,
      default: DEFAULT_STATE,
      async options() {
        const { states = [] } = await this.listStates();
        return states.map((state) => ({
          label: `${state.name_en} (${state.abbr})`,
          value: state.abbr,
        }));
      },
    },
    states: {
      type: "string[]",
      label: "States",
      description: "US state codes or names to compare, up to 10, e.g. `[\"TX\", \"CA\", \"FL\"]`. Leave blank to compare the six default markets (TX, CA, FL, NY, IL, AZ). Use **List States** to find state codes.",
      optional: true,
      async options() {
        const { states = [] } = await this.listStates();
        return states.map((state) => ({
          label: `${state.name_en} (${state.abbr})`,
          value: state.abbr,
        }));
      },
    },
    quantity: {
      type: "integer",
      label: "Job Size",
      description: "Job size in the trade unit, e.g. `3` bedrooms for cleaning or `12` for 1,200 sq ft of painting. Leave blank to use the default from **List Trades** (the `default_quantity` field).",
      optional: true,
    },
    serviceLevel: {
      type: "string",
      label: "Service Level",
      description: "Optional service level value for the trade, e.g. `estandar` or `profunda`. Use **List Trades** to see the `service_levels` values for the selected trade.",
      optional: true,
      async options({ trade } = {}) {
        if (!trade) {
          return [];
        }
        const { trades = [] } = await this.listTrades();
        const selected = trades.find((item) => item.slug === trade);
        return (selected?.service_levels || []).map((level) => ({
          label: level.label_en,
          value: level.value,
        }));
      },
    },
    frequency: {
      type: "string",
      label: "Frequency",
      description: "Optional recurrence value for the trade, e.g. `unica` or `semanal`. Use **List Trades** to see the `frequencies` values for the selected trade.",
      optional: true,
      async options({ trade } = {}) {
        if (!trade) {
          return [];
        }
        const { trades = [] } = await this.listTrades();
        const selected = trades.find((item) => item.slug === trade);
        return (selected?.frequencies || []).map((frequency) => ({
          label: frequency.label_en,
          value: frequency.value,
        }));
      },
    },
    metro: {
      type: "string",
      label: "Metro Area",
      description: "Optional metro city inside the state, e.g. `Austin` or `Miami`. Use **List States** to see the `metros` values for the selected state.",
      optional: true,
      async options({ state } = {}) {
        if (!state) {
          return [];
        }
        const { states = [] } = await this.listStates();
        const selected = states.find((item) => item.abbr === state
          || item.slug === state
          || item.name_en === state);
        return (selected?.metros || []).map((metro) => ({
          label: metro,
          value: metro,
        }));
      },
    },
    addons: {
      type: "string[]",
      label: "Add-ons",
      description: "Optional add-on IDs for the trade, e.g. `[\"horno\", \"ventanas\"]`. Use **List Trades** to see the `addons` IDs for the selected trade.",
      optional: true,
      async options({ trade } = {}) {
        if (!trade) {
          return [];
        }
        const { trades = [] } = await this.listTrades();
        const selected = trades.find((item) => item.slug === trade);
        return (selected?.addons || []).map((addon) => ({
          label: `${addon.label_en} (+$${addon.flat_usd})`,
          value: addon.id,
        }));
      },
    },
    profitMarginPct: {
      type: "integer",
      label: "Profit Margin (%)",
      description: "Target profit margin percentage from 5 to 45, e.g. `20`. Defaults to `20`.",
      optional: true,
      min: 5,
      max: 45,
      default: DEFAULT_PROFIT_MARGIN_PCT,
    },
  },
  methods: {
    _baseUrl() {
      return BASE_URL;
    },
    _headers() {
      return {
        Accept: "application/json",
      };
    },
    _makeRequest({
      $ = this, ...args
    } = {}) {
      return axios($, {
        baseURL: this._baseUrl(),
        headers: this._headers(),
        ...args,
      });
    },
    listTrades(args = {}) {
      return this._makeRequest({
        url: "/api/v1/trades",
        ...args,
      });
    },
    listStates(args = {}) {
      return this._makeRequest({
        url: "/api/v1/states",
        ...args,
      });
    },
    calculatePrice({
      state,
      trade,
      quantity,
      serviceLevel,
      frequency,
      metro,
      addons,
      profitMarginPct,
      ...args
    } = {}) {
      return this._makeRequest({
        url: "/api/v1/price",
        params: {
          state,
          trade,
          quantity,
          service_level: serviceLevel,
          frequency,
          metro,
          addons: addons?.length
            ? addons.join(",")
            : undefined,
          profit_margin_pct: profitMarginPct,
        },
        ...args,
      });
    },
    compareStateRates({
      trade,
      states,
      quantity,
      ...args
    } = {}) {
      return this._makeRequest({
        url: "/api/v1/compare",
        params: {
          trade,
          states: states?.length
            ? states.join(",")
            : undefined,
          quantity,
        },
        ...args,
      });
    },
    generateQuoteDraft({
      state,
      trade,
      language,
      quantity,
      serviceLevel,
      frequency,
      metro,
      addons,
      profitMarginPct,
      clientName,
      businessName,
      ...args
    } = {}) {
      return this._makeRequest({
        method: "POST",
        url: "/api/v1/quote",
        data: {
          state,
          trade,
          language,
          quantity,
          service_level: serviceLevel,
          frequency,
          metro,
          addons,
          profit_margin_pct: profitMarginPct,
          client_name: clientName,
          business_name: businessName,
        },
        ...args,
      });
    },
  },
};
