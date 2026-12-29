import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "signalradar",
  propDefinitions: {
    domain: {
      type: "string",
      label: "Domain",
      description: "Target company domain (for example, `linear.app`).",
    },
    domains: {
      type: "string[]",
      label: "Domains",
      description: "List of up to 5 company domains (for example, `[\"linear.app\", \"stripe.com\"]`).",
    },
    sinceDays: {
      type: "integer",
      label: "Since Days",
      description: "Lookback window in UTC days (1 to 365). Example: `14`.",
      min: 1,
      max: 365,
      optional: true,
    },
    includePricingDiff: {
      type: "boolean",
      label: "Include Pricing Diff",
      description: "Set to `true` to detect live SaaS `/pricing` tier changes against stored baselines.",
      optional: true,
      default: true,
    },
    includeSec: {
      type: "boolean",
      label: "Include SEC Catalysts",
      description: "Set to `true` to include SEC Form D and Form 8-K catalysts.",
      optional: true,
      default: true,
    },
    ats: {
      type: "string",
      label: "ATS Platform",
      description: "Restrict hiring velocity queries to a specific indexed ATS platform. Example: `greenhouse`.",
      options: [
        "workday",
        "greenhouse",
        "ashby",
        "lever",
      ],
      optional: true,
    },
    minDeltaJobs: {
      type: "integer",
      label: "Minimum Net Job Delta",
      description: "Only return companies with at least this net role change over the window. Example: `5`.",
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum trend rows returned (1 to 100). Example: `25`.",
      min: 1,
      max: 100,
      optional: true,
      default: 25,
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.openagentgateway.shop/radar";
    },
    _headers() {
      return {
        "X-API-Market-Secret": this.$auth.api_key,
      };
    },
    _makeRequest({
      $ = this,
      path,
      ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(),
        ...opts,
      });
    },
    getBuyingSignals(opts = {}) {
      return this._makeRequest({
        path: "/signals",
        ...opts,
      });
    },
    postBuyingSignals(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/signals",
        ...opts,
      });
    },
    getHiringTrends(opts = {}) {
      return this._makeRequest({
        path: "/hiring-trends",
        ...opts,
      });
    },
    detectPricingChanges(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/pricing-changes",
        ...opts,
      });
    },
  },
};
