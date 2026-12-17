import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "wappalyzer",
  propDefinitions: {
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description: "Use a unique key per operation. Reuse it only for retries of the same input.",
      optional: true,
    },
  },
  methods: {
    postV3({
      $, path, data, idempotencyKey,
    }) {
      return axios($, {
        method: "POST",
        url: `https://api.wappalyzer.com/v3/${path}`,
        maxRedirects: 0,
        headers: {
          Authorization: `Bearer ${this.$auth.api_key}`,
          ...(idempotencyKey && {
            "Idempotency-Key": idempotencyKey,
          }),
        },
        data,
      });
    },
    _baseUrl() {
      return "https://api.wappalyzer.com/v2";
    },
    _headers() {
      return {
        "x-api-key": `${this.$auth.api_key}`,
      };
    },
    _makeRequest({
      $ = this,
      path,
      ...args
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(),
        ...args,
      });
    },
    getTechnologies(args = {}) {
      return this._makeRequest({
        path: "/lookup",
        ...args,
      });
    },
  },
};
