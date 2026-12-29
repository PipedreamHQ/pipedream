import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "verdo",
  propDefinitions: {
    decisionId: {
      type: "string",
      label: "Decision ID",
      description: "The decision's UUID, e.g. `3f1e2d4c-5b6a-4789-8a1b-2c3d4e5f6a7b`. Select one, or use the `decision_id` that **List Decisions** returns (or the `id` that **Create Decision** returns).",
      async options() {
        const { decisions = [] } = await this.listDecisions();
        return decisions.map((d) => ({
          label: `${d.title} (${d.status})`,
          value: d.decision_id,
        }));
      },
    },
    query: {
      type: "string",
      label: "Search Text",
      description: "Words from the decision's title, e.g. `vendor contract`.",
    },
    lifecycleStatus: {
      type: "string[]",
      label: "Status",
      description: "Only decisions in these statuses, e.g. `active`.",
      options: [
        "draft",
        "active",
        "decided",
        "implemented",
        "stalled",
        "superseded",
        "reversed",
        "cancelled",
        "rejected",
      ],
      optional: true,
    },
    authorityMode: {
      type: "string",
      label: "Authority Mode",
      description: "How the decision closes, e.g. `majority`.",
      options: [
        {
          label: "Majority",
          value: "majority",
        },
        {
          label: "Consensus",
          value: "consensus",
        },
      ],
      default: "majority",
      optional: true,
    },
    tags: {
      type: "string[]",
      label: "Tags",
      description: "Labels for the decision, e.g. `finance`. A workspace routing rule that matches one assigns its approver.",
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return "https://verdo.ink/api";
    },
    _makeRequest({
      $ = this, path, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: {
          "X-Api-Key": this.$auth.api_key,
          "User-Agent": "pipedream-verdo",
        },
        ...opts,
      });
    },
    createDecision(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/zapier/decisions",
        ...opts,
      });
    },
    getDecision({
      decisionId, ...opts
    }) {
      return this._makeRequest({
        path: `/zapier/decisions/${encodeURIComponent(decisionId)}`,
        ...opts,
      });
    },
    listDecisions(opts = {}) {
      return this._makeRequest({
        path: "/zapier/decisions/search",
        ...opts,
      });
    },
    searchPastDecisions(opts = {}) {
      return this._makeRequest({
        path: "/zapier/decisions/precedent",
        ...opts,
      });
    },
    editDecision({
      decisionId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/v1/decisions/${encodeURIComponent(decisionId)}/edit`,
        ...opts,
      });
    },
    cancelDecision({
      decisionId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/v1/decisions/${encodeURIComponent(decisionId)}/cancel`,
        ...opts,
      });
    },
    createWebhook(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/webhooks/subscribe",
        ...opts,
      });
    },
    deleteWebhook({
      subscriptionId, ...opts
    }) {
      return this._makeRequest({
        method: "DELETE",
        path: `/v1/webhooks/${encodeURIComponent(subscriptionId)}`,
        ...opts,
      });
    },
  },
};
