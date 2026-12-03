import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "agentapigate",
  authType: "keys",
  propDefinitions: {
    format: {
      type: "string",
      label: "Response Format",
      description: "Token-optimized output format (e.g. `compact` saves ~75% tokens, `md` saves ~85% tokens).",
      options: [
        {
          label: "Compact JSON (-75% tokens)",
          value: "compact",
        },
        {
          label: "Canonical JSON",
          value: "json",
        },
        {
          label: "LLM Markdown (-85% tokens)",
          value: "md",
        },
      ],
      optional: true,
      default: "compact",
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of items to return from 1 to 50 (e.g. `10`).",
      optional: true,
      default: 10,
      min: 1,
      max: 50,
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.agentapigate.ai";
    },
    _headers() {
      return {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "Accept": "application/json",
        "X-Client-Source": "pipedream",
      };
    },
    _makeRequest({
      $ = this,
      path,
      headers,
      ...otherOpts
    }) {
      const requestConfig = {
        url: `${this._baseUrl()}${path}`,
        headers: {
          ...this._headers(),
          ...headers,
        },
        ...otherOpts,
      };
      if (typeof this._transport === "function") {
        return this._transport($, requestConfig);
      }
      return axios($, requestConfig);
    },
    searchWeb(opts = {}) {
      return this._makeRequest({
        method: "GET",
        path: "/v1/search/google/web",
        ...opts,
      });
    },
    extractWebpageMarkdown(opts = {}) {
      return this._makeRequest({
        method: "GET",
        path: "/v1/web/extract/markdown",
        ...opts,
      });
    },
    searchRedditPosts(opts = {}) {
      return this._makeRequest({
        method: "GET",
        path: "/v1/reddit/search/posts",
        ...opts,
      });
    },
    enrichCompany({
      enrichmentSource = "crunchbaseDomain",
      ...opts
    } = {}) {
      const path = enrichmentSource === "contactsAndTech"
        ? "/v1/b2b/website/contacts_and_tech"
        : "/v1/b2b/crunchbase/company_by_domain";
      return this._makeRequest({
        method: "GET",
        path,
        ...opts,
      });
    },
    getAccountBalance(opts = {}) {
      return this._makeRequest({
        method: "GET",
        path: "/v1/balance",
        ...opts,
      });
    },
  },
};
