import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "allswap",
  propDefinitions: {
    fromAssetId: {
      type: "string",
      label: "From Asset ID",
      description: "Source asset identifier from AllSwap /v2/assets (e.g. `btc` or `eth`)",
    },
    toAssetId: {
      type: "string",
      label: "To Asset ID",
      description: "Destination asset identifier from AllSwap /v2/assets (e.g. `sol` or `usdt-trc20`)",
    },
    amount: {
      type: "string",
      label: "Deposit Amount",
      description: "Amount of the source asset to swap",
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.allswap.io";
    },
    _headers() {
      const headers = {
        "Content-Type": "application/json",
      };
      if (this.$auth?.api_key) {
        headers["x-api-key"] = this.$auth.api_key;
      }
      return headers;
    },
    _makeRequest({
      $ = this, path, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(),
        ...opts,
      });
    },
    listAssets(opts = {}) {
      return this._makeRequest({
        path: "/v2/assets",
        ...opts,
      });
    },
    previewQuote(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v2/quote-previews",
        ...opts,
      });
    },
  },
};
