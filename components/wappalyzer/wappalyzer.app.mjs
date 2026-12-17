import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "wappalyzer",
  propDefinitions: {
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description: "Use 8–128 letters (A-Z, a-z), digits, underscores, periods, colons or hyphens, e.g. `order-12345`. Use a unique key per operation. Reuse it only for retries of the same input.",
      optional: true,
    },
  },
  methods: {
    lookupWebsite({
      $, website, idempotencyKey,
    }) {
      return this._postV3({
        $,
        path: "lookups",
        data: {
          targets: [website],
        },
        idempotencyKey,
      });
    },
    resolveCompany({
      $, company, idempotencyKey,
    }) {
      return this._postV3({
        $,
        path: "companies/resolve",
        data: {
          name: company,
        },
        idempotencyKey,
      });
    },
    verifyEmail({
      $, email, idempotencyKey,
    }) {
      return this._postV3({
        $,
        path: "verify",
        data: {
          emails: [email],
        },
        idempotencyKey,
      });
    },
    _postV3({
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
